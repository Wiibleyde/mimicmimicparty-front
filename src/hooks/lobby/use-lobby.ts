import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useToastManager } from "@/components/ui/toast";
import { gameModeInfo, modeDefaultRounds } from "@/lib/lobby/game-modes";
import { clearLobbySession, getLobbySession, markTokenConsumed } from "@/lib/lobby/session";
import type { ServerMessage } from "@/lib/ws/protocol";
import { INITIAL_LOBBY_CONNECTION } from "./lobby-connection";
import { useHostChangeNotice } from "./use-host-change-notice";
import { useImitationSubmitter } from "./use-imitation-submitter";
import { useLobbyActions } from "./use-lobby-actions";
import { useLobbyFavorite } from "./use-lobby-favorite";
import { useLobbyGame } from "./use-lobby-game";
import { useLobbyGuess } from "./use-lobby-guess";
import { useLobbyMode } from "./use-lobby-mode";
import { useLobbyPacks } from "./use-lobby-packs";
import { useLobbyReady } from "./use-lobby-ready";
import { useLobbyReplay } from "./use-lobby-replay";
import { useLobbyRoom } from "./use-lobby-room";
import { useLobbyRound } from "./use-lobby-round";
import { useLobbyWheel } from "./use-lobby-wheel";

export function useLobby(roomCode: string) {
    const [session] = useState(() => getLobbySession(roomCode));
    const playerId = session?.playerId;
    const selfId = playerId ?? "you";
    const navigate = useNavigate();
    const { add: addToast } = useToastManager();

    const [spectatorCount, setSpectatorCount] = useState(0);
    const [connection, setConnection] = useState(INITIAL_LOBBY_CONNECTION);
    const ready = useLobbyReady(roomCode, selfId);
    const room = useLobbyRoom(playerId);
    const hostChange = useHostChangeNotice(room.roomState);
    const game = useLobbyGame();
    const packs = useLobbyPacks(
        connection.send,
        room.roomState?.players.find((player) => player.id === playerId)?.userId ?? null,
        !game.game || game.game.phase === "lobby",
    );
    const actions = useLobbyActions(connection);
    const mode = useLobbyMode(connection.send, (next) =>
        actions.setRounds(modeDefaultRounds(next)),
    );
    const wheel = useLobbyWheel(connection.send);
    const favorite = useLobbyFavorite(connection.send);
    const guess = useLobbyGuess(connection.send);
    const replay = useLobbyReplay(roomCode, connection);
    const imitation = useImitationSubmitter({
        roomCode,
        sessionToken: session?.sessionToken,
        selfId,
        gameRef: game.gameRef,
        send: connection.send,
        serverNow: connection.serverNow,
    });
    const round = useLobbyRound({
        game: game.game,
        readyProgress: game.readyProgress,
        selfId,
        connection,
    });

    const { resetReady } = ready;
    const { resetStandings } = game;
    const { resetForNextGame: resetActions } = actions;
    const { reset: resetFavorite } = favorite;
    const { reset: resetReplay } = replay;
    const resetForNextGame = useCallback(() => {
        resetActions();
        resetStandings();
        resetReady();
        resetFavorite();
        resetReplay();
    }, [resetActions, resetStandings, resetReady, resetFavorite, resetReplay]);

    const leaveRoom = () => {
        // Hors ligne, le serveur garde la place : la session reste le seul moyen de la reprendre.
        if (connection.send({ type: "leave" })) clearLobbySession(roomCode);
    };

    const handleServerMessage = (message: ServerMessage) => {
        switch (message.type) {
            case "players_updated":
                room.applyPlayersUpdated(message.payload);
                break;
            case "settings_updated":
                packs.applySettings(message.payload);
                mode.applySettings(message.payload);
                wheel.applySettings(message.payload);
                break;
            case "spectators_updated":
                setSpectatorCount(message.payload.count);
                break;
            case "player_disconnected":
            case "player_reconnected":
                room.announcePlayerConnection(message.type, message.payload.playerId);
                break;
            case "phase_changed": {
                const previousPhase = game.applyPhaseChange(message.payload);
                const { phase } = message.payload;
                if (phase === "wheel" || phase === "loading" || phase === "lobby") {
                    imitation.reset();
                }
                if (phase === "imitating") imitation.resendImitation();
                // Ce vote partage `favorite` et le `roundId` du dernier coup de cœur. Reçu à
                // l'ouverture et à la reconnexion : repartir sans choix pour que tout clic soit envoyé.
                if (phase === "funny_vote") favorite.reset();
                actions.onPhaseChanged();
                if (previousPhase && previousPhase !== "lobby" && phase === "lobby") {
                    resetForNextGame();
                }
                break;
            }
            case "vote_update":
                game.applyVoteUpdate(message.payload);
                break;
            case "leaderboard":
                game.applyLeaderboard(message.payload.entries);
                break;
            case "titles":
                game.setTitles(message.payload.titles);
                break;
            case "replay_takes":
                replay.applyTakes(message.payload.takes);
                break;
            case "replay_state":
                replay.applyState(message.payload);
                break;
            case "favorites":
                favorite.applyResults(message.payload);
                break;
            case "ready_progress":
                game.setReadyProgress(message.payload);
                break;
            case "welcome":
                markTokenConsumed(roomCode);
                // Une réponse envoyée juste avant la coupure a pu se perdre : `ownChoice` fait foi.
                guess.reset();
                // Un back antérieur n'envoie pas phase_changed à la reconnexion en lobby : un play_again
                // reçu pendant la coupure ne serait jamais vu.
                if (game.gameRef.current?.phase === "finished") {
                    game.clearGame();
                    resetForNextGame();
                }
                break;
            case "error": {
                if (message.payload.code === "INVALID_SESSION") {
                    clearLobbySession(roomCode);
                    addToast({ title: "La partie n'est plus disponible" });
                    navigate({ to: "/" });
                    break;
                }
                if (mode.handleRefusal(message.payload.code)) {
                    addToast({ title: message.payload.message });
                    break;
                }
                if (message.payload.code === "PACK_UNAVAILABLE") packs.refresh();
                if (favorite.handleRefusal(message.payload.code)) break;
                if (guess.handleRefusal(message.payload.code)) {
                    addToast({ title: message.payload.message });
                    break;
                }
                if (imitation.handleRefusal(message.payload.code)) break;
                actions.onActionRefused(
                    message.payload,
                    game.gameRef.current?.phase === "finished",
                    gameModeInfo(mode.mode).fixedRounds,
                );
                break;
            }
        }
    };

    return {
        session,
        selfId,
        connection,
        setConnection,
        spectatorCount,
        handleServerMessage,
        ready,
        room,
        hostChange,
        game,
        actions,
        packs,
        mode,
        wheel,
        leaveRoom,
        favorite,
        guess,
        replay,
        imitation,
        round,
    };
}

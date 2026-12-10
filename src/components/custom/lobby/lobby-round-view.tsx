import RoundIntermissionScreen from "@/components/custom/round/round-intermission-screen";
import FinalRankingScreen from "@/components/custom/scoreboard/final-ranking-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { useLobbyFavorite } from "@/hooks/lobby/use-lobby-favorite";
import type { useLobbyRound } from "@/hooks/lobby/use-lobby-round";
import { gameFavoriteSummary, roundFavoriteSummary } from "@/lib/lobby/favorites";
import { toFinalRanking } from "@/lib/lobby/final-ranking";
import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import type { Standings } from "@/lib/lobby/score-board";
import type { TakeAudio } from "@/lib/take/take-recorder";
import type { PhaseChange, SoundFeatures } from "@/lib/ws/protocol";
import LobbyActiveRoundView, { ACTIVE_ROUND_PHASES } from "./lobby-active-round-view";
import LobbyRevealView from "./lobby-reveal-view";

type LobbyRoundViewProps = {
    roomCode: string;
    game: PhaseChange;
    playerId: string | undefined;
    roomState: RoomState | null;
    standings: Standings;
    scorePlayers: ScorePlayer[];
    round: ReturnType<typeof useLobbyRound>;
    favorite: ReturnType<typeof useLobbyFavorite>;
    serverNow: () => number;
    playerCount: number;
    isHost: boolean;
    replay: { replaying: boolean; error: string | null; onPlayAgain: () => void };
    imitation: {
        onAudio: (audio: TakeAudio) => void;
        onFeatures: (features: SoundFeatures) => Promise<void>;
    };
};

const LobbyRoundView = ({
    roomCode,
    game,
    playerId,
    roomState,
    standings,
    scorePlayers,
    round,
    favorite,
    serverNow,
    playerCount,
    isHost,
    replay,
    imitation,
}: LobbyRoundViewProps) => {
    const { view, intermissionSecondsLeft } = round;
    const roundNumber = (game.round?.index ?? 0) + 1;
    const roundTotal = game.round?.total ?? 1;
    const { revealRound } = view;
    const revealedIndex =
        revealRound?.revealOrder.indexOf(revealRound.revealedPlayerId ?? "") ?? -1;
    const previousPlayerId =
        revealedIndex > 0 ? (revealRound?.revealOrder[revealedIndex - 1] ?? null) : null;
    const hostControls = isHost
        ? {
              onNext: round.onNext,
              onRevealPlayer: round.onRevealPlayer,
              previousPlayerId,
          }
        : null;
    const nameOf = (id: string) => nicknameOf(roomState, id);

    if (view.skippedFromRound) {
        return (
            <RoundIntermissionScreen
                roomCode={roomCode}
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                players={scorePlayers}
                secondsLeft={intermissionSecondsLeft}
                message="Le son n'a pas chargé à temps : tu ne joues pas cette manche."
            />
        );
    }
    if (ACTIVE_ROUND_PHASES.includes(game.phase)) {
        return (
            <LobbyActiveRoundView
                roomCode={roomCode}
                game={game}
                scorePlayers={scorePlayers}
                round={round}
                serverNow={serverNow}
                playerCount={playerCount}
                imitation={imitation}
            />
        );
    }
    if (game.phase === "finished") {
        return (
            <FinalRankingScreen
                players={toFinalRanking(standings.entries, roomState?.players ?? [], playerId)}
                isHost={isHost}
                replaying={replay.replaying}
                error={replay.error}
                onPlayAgain={replay.onPlayAgain}
                favoriteSummary={gameFavoriteSummary(favorite.results, nameOf)}
            />
        );
    }
    if (revealRound?.revealedPlayerId && revealRound.revealedScore) {
        return (
            <LobbyRevealView
                key={`${revealRound.id}:${revealRound.revealedPlayerId}`}
                revealRound={revealRound}
                revealedPlayerId={revealRound.revealedPlayerId}
                revealedScore={revealRound.revealedScore}
                nextRevealedId={view.nextRevealedId}
                secondsLeft={intermissionSecondsLeft}
                playerId={playerId}
                roomState={roomState}
                scorePlayers={scorePlayers}
                favorite={favorite}
                hostControls={hostControls}
            />
        );
    }
    return (
        <RoundIntermissionScreen
            roomCode={roomCode}
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            players={scorePlayers}
            secondsLeft={intermissionSecondsLeft}
            gameOver={false}
            hostControls={hostControls}
            highlight={roundFavoriteSummary(game, favorite.results, nameOf)}
        />
    );
};

export default LobbyRoundView;

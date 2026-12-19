import { LeaveRoomContext } from "@/hooks/lobby/leave-room-context";
import { useLobby } from "@/hooks/lobby/use-lobby";
import { blockingPlayerNames } from "@/lib/lobby/player-status";
import { waitingRoomPlayers } from "@/lib/lobby/waiting-room";
import { playerColorClassName } from "@/lib/player-colors";
import ConnectionBanner from "./connection-banner";
import ConnectionLostToast from "./connection-lost-toast";
import HostChangedDialog from "./host-changed-dialog";
import LobbyRealtimeSync from "./lobby-realtime-sync";
import LobbyRoundView from "./lobby-round-view";
import { toScorePlayers } from "./lobby-score-players";
import LobbyWaitingRoom from "./lobby-waiting-room";

const DEFAULT_NICKNAME = "Toi";
const DEFAULT_COLOR = "chart-1";

type LobbyPageProps = {
    roomCode: string;
};

const LobbyPage = ({ roomCode }: LobbyPageProps) => {
    const lobby = useLobby(roomCode);
    const { session, selfId, connection, ready, room, game, actions, packs, mode, round } = lobby;
    const { roomState } = room;
    const nickname = session?.pseudo ?? DEFAULT_NICKNAME;
    const color = session?.color ?? DEFAULT_COLOR;

    const currentHostId = roomState?.hostId ?? session?.hostId;
    const isHost = !currentHostId || !session?.playerId || currentHostId === session.playerId;
    const players = waitingRoomPlayers({
        roomState,
        selfId,
        nickname,
        color,
        ready: ready.ready,
        isHost,
        hostId: currentHostId,
    });
    const scorePlayers = toScorePlayers({
        roomState,
        standings: game.standings,
        round: game.game?.round ?? null,
        selfId: session?.playerId,
        showRoundResults: game.game?.phase === "reveal" || game.game?.phase === "results",
        revealNavigable: game.game?.phase === "reveal",
        fallbackSelf: {
            name: `${nickname} (toi)`,
            color: playerColorClassName(color),
        },
    });

    return (
        <LeaveRoomContext value={lobby.leaveRoom}>
            {session?.token && session.sessionToken && (
                <LobbyRealtimeSync
                    roomCode={roomCode}
                    token={session.token}
                    sessionToken={session.sessionToken}
                    tokenConsumed={session.tokenConsumed ?? false}
                    ready={ready.ready}
                    onMessage={lobby.handleServerMessage}
                    onConnectionChange={lobby.setConnection}
                />
            )}
            {connection.status === "reconnecting" && (
                <ConnectionLostToast
                    retryInMs={connection.retryInMs}
                    onRetry={connection.retryNow}
                />
            )}
            {connection.status === "replaced" && (
                <ConnectionBanner
                    title="Cette partie est ouverte dans un autre onglet"
                    detail="Tes actions ici ne sont plus envoyées."
                    actionLabel="Reprendre ici"
                    onAction={connection.retryNow}
                />
            )}
            {lobby.hostChange.notice && (
                <HostChangedDialog
                    {...lobby.hostChange.notice}
                    onAcknowledge={lobby.hostChange.dismiss}
                />
            )}
            {game.game && game.game.phase !== "lobby" ? (
                <LobbyRoundView
                    game={game.game}
                    playerId={session?.playerId}
                    roomState={roomState}
                    standings={game.standings}
                    titles={game.titles}
                    scorePlayers={scorePlayers}
                    round={round}
                    favorite={lobby.favorite}
                    guess={lobby.guess}
                    bestTakes={lobby.replay}
                    serverNow={connection.serverNow}
                    playerCount={players.length}
                    isHost={isHost}
                    send={connection.send}
                    spectatorCount={lobby.spectatorCount}
                    replay={{
                        replaying: actions.replaying,
                        error: actions.replayError,
                        onPlayAgain: actions.playAgain,
                    }}
                    imitation={{
                        onAudio: lobby.imitation.uploadTakeAudio,
                        onFeatures: lobby.imitation.submitImitation,
                    }}
                />
            ) : (
                <LobbyWaitingRoom
                    roomCode={roomCode}
                    spectatorCount={lobby.spectatorCount}
                    players={players}
                    isHost={isHost}
                    rounds={actions.rounds}
                    onRoundsChange={actions.setRounds}
                    advance={actions.advance}
                    onAdvanceChange={actions.setAdvance}
                    starting={actions.starting}
                    startError={actions.startError}
                    packs={packs}
                    mode={mode}
                    wheel={lobby.wheel}
                    onStart={actions.startGame}
                    otherPlayersCount={roomState ? roomState.players.length - 1 : 0}
                    notReadyNames={
                        roomState ? blockingPlayerNames(roomState.players, roomState.hostId) : []
                    }
                    ready={ready.ready}
                    onToggleReady={ready.toggleReady}
                    keepTakes={lobby.replay.keepTakes}
                    onKeepTakesChange={lobby.replay.changeKeepTakes}
                />
            )}
        </LeaveRoomContext>
    );
};

export default LobbyPage;

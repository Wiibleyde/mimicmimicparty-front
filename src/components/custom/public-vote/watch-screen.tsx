import AudioPlayer from "@/components/custom/audio-player";
import LeaveButton from "@/components/custom/leave-button";
import ConnectionLostToast from "@/components/custom/lobby/connection-lost-toast";
import PageLayout from "@/components/custom/page-layout";
import PlayerAvatar from "@/components/custom/player-avatar";
import { Badge } from "@/components/ui/badge";
import { useAudience } from "@/hooks/public-vote/use-audience";
import { useCountdown } from "@/hooks/realtime/use-countdown";
import { apiUrl } from "@/lib/api/url";
import { nicknameOf } from "@/lib/lobby/room-state";
import { scoreBoard } from "@/lib/lobby/score-board";
import { audienceHeadline } from "@/lib/public-vote/audience-headline";
import { spectatorCountLabel } from "@/lib/public-vote/spectator-count";
import type { WatchSession } from "@/lib/public-vote/watch-session";
import WatchVote from "./watch-vote";

type WatchScreenProps = {
    roomCode: string;
    session: WatchSession;
    onRefused: () => void;
};

const WatchScreen = ({ roomCode, session, onRefused }: WatchScreenProps) => {
    const { connection, roomState, watchable, spectatorCount, game, standings, votedId } =
        useAudience(
            { type: "rejoin", payload: { code: roomCode, sessionToken: session.sessionToken } },
            onRefused,
        );
    const secondsLeft = useCountdown(game?.deadline ?? null, connection.serverNow);
    const round = game?.round ?? null;
    const phase = game?.phase ?? "lobby";
    const revealedName =
        round?.revealedPlayerId && phase === "reveal"
            ? nicknameOf(roomState, round.revealedPlayerId)
            : null;
    const rows = scoreBoard(roomState?.players ?? [], standings, round, undefined);

    return (
        <PageLayout
            headerButtons={[
                <Badge key="spectators" variant="neutral">
                    {spectatorCountLabel(spectatorCount)}
                </Badge>,
                <LeaveButton key="leave" />,
            ]}
            className="flex w-full max-w-xl flex-1 flex-col gap-5"
        >
            {connection.status === "reconnecting" && (
                <ConnectionLostToast
                    retryInMs={connection.retryInMs}
                    onRetry={connection.retryNow}
                />
            )}
            <div className="flex flex-col gap-1 text-center">
                <p className="font-mono text-xs uppercase text-muted-foreground">
                    Salle {roomCode}
                    {round && ` · Manche ${round.index + 1} / ${round.total}`}
                    {session.nickname && ` · ${session.nickname}`}
                </p>
                <h1 className="font-grotesque text-3xl font-bold text-foreground">
                    {connection.status === "replaced"
                        ? "Cette partie est ouverte dans un autre onglet"
                        : watchable
                          ? audienceHeadline(phase)
                          : "L'hôte a choisi un mode sans public"}
                </h1>
                {secondsLeft !== null && (
                    <p className="text-base text-muted-foreground">{secondsLeft} s</p>
                )}
            </div>
            {revealedName && (
                <div className="flex flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
                    <p className="font-bold text-foreground">Imitation de {revealedName}</p>
                    {round?.takeUrl && (
                        <AudioPlayer
                            key={round.takeUrl}
                            src={apiUrl(round.takeUrl)}
                            label={`Imitation de ${revealedName}`}
                        />
                    )}
                </div>
            )}
            {round?.vote && (phase === "voting" || phase === "results") && (
                <WatchVote
                    round={round}
                    vote={round.vote}
                    roomState={roomState}
                    votedId={votedId}
                    send={connection.send}
                />
            )}
            <ul aria-label="Joueurs" className="flex flex-col gap-2">
                {rows.map((row) => (
                    <li
                        key={row.id}
                        className="flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-4 py-2"
                    >
                        <PlayerAvatar
                            nickname={row.nickname}
                            color={row.color}
                            avatarUrl={row.avatarUrl}
                            size="sm"
                        />
                        <span className="min-w-0 flex-1 truncate font-bold">{row.nickname}</span>
                        <span>{Math.round(row.total)} pts</span>
                    </li>
                ))}
            </ul>
        </PageLayout>
    );
};

export default WatchScreen;

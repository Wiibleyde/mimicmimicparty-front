import { useState } from "react";
import { useAudience } from "@/hooks/public-vote/use-audience";
import { useCountdown } from "@/hooks/realtime/use-countdown";
import { nicknameOf } from "@/lib/lobby/room-state";
import { audienceHeadline } from "@/lib/public-vote/audience-headline";
import { voteHeadline, voteRows } from "@/lib/public-vote/vote-results";
import VoteBars from "./vote-bars";

type OverlayPageProps = { roomCode: string; token: string };

const CARD_CLASS =
    "rounded-base border-2 border-border bg-secondary-background p-[0.75em] text-foreground shadow-shadow";

const OverlayContent = ({
    roomCode,
    token,
    onRefused,
}: OverlayPageProps & { onRefused: () => void }) => {
    const { connection, roomState, watchable, game } = useAudience(
        { type: "overlay", payload: { code: roomCode, token } },
        onRefused,
    );
    const secondsLeft = useCountdown(game?.deadline ?? null, connection.serverNow);
    if (!watchable || !game) return null;

    const { phase, round } = game;
    const vote = phase === "voting" || phase === "results" ? round?.vote : null;
    const revealedId = phase === "reveal" ? round?.revealedPlayerId : null;
    return (
        <>
            <div className={CARD_CLASS}>
                {round && (
                    <p>
                        Manche {round.index + 1} / {round.total}
                        {vote?.status === "open" && secondsLeft !== null && ` · ${secondsLeft} s`}
                    </p>
                )}
                <p className="font-grotesque text-[1.5em] font-bold leading-tight">
                    {vote ? voteHeadline(vote, roomState) : audienceHeadline(phase)}
                </p>
                {revealedId && (
                    <p className="text-[1.25em]">
                        Imitation de {nicknameOf(roomState, revealedId)}
                    </p>
                )}
            </div>
            {vote && <VoteBars rows={voteRows(vote, roomState)} />}
        </>
    );
};

/** Lecture seule, sans contrôle ni son : le son de la partie vient de la page du streamer. */
const OverlayPage = ({ roomCode, token }: OverlayPageProps) => {
    const [refused, setRefused] = useState(false);

    return (
        <main
            data-overlay
            className="flex w-[32em] max-w-full flex-col gap-[0.75em] p-[1em] text-[max(12px,min(1.25vw,1.8vh))]"
        >
            {refused ? (
                <p className={CARD_CLASS}>
                    Overlay indisponible : copie à nouveau son lien depuis le lobby.
                </p>
            ) : (
                <OverlayContent
                    roomCode={roomCode}
                    token={token}
                    onRefused={() => setRefused(true)}
                />
            )}
        </main>
    );
};

export default OverlayPage;

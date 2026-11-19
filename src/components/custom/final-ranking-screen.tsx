import { Link } from "@tanstack/react-router";
import { useId } from "react";
import type { PlayerColorId } from "@/components/custom/color-picker";
import FormErrorBanner from "@/components/custom/form-error-banner";
import PageLayout from "@/components/custom/pagelayout";
import PlayerAvatar from "@/components/custom/player-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type FinalRankingPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    total: number;
    rank: number;
    isSelf: boolean;
};

type FinalRankingScreenProps = {
    players: FinalRankingPlayer[];
    isHost: boolean;
    replaying: boolean;
    error: string | null;
    onPlayAgain: () => void;
};

const PODIUM_ORDERS = ["order-2", "order-1", "order-3"] as const;

const RANK_STEPS = [
    "h-40 bg-chart-1 lg:h-62",
    "h-27 bg-chart-3 lg:h-42",
    "h-20 bg-chart-2 lg:h-30",
] as const;

const pointsFormat = new Intl.NumberFormat("fr-FR");
const namesFormat = new Intl.ListFormat("fr", { type: "conjunction" });

const formatPoints = (total: number) => `${pointsFormat.format(total)} pts`;

const displayName = (player: FinalRankingPlayer) =>
    player.isSelf ? `${player.nickname} (toi)` : player.nickname;

function winnerTitle(players: FinalRankingPlayer[]) {
    const winners = players.filter((player) => player.rank === 1);
    if (winners.length === 0) return "Partie terminée !";
    if (winners.length > 1) {
        return `Égalité ! ${namesFormat.format(winners.map((winner) => winner.nickname))} gagnent la partie !`;
    }
    const [winner] = winners;
    return winner.isSelf ? "Tu gagnes la partie !" : `${winner.nickname} gagne la partie !`;
}

const FinalRankingScreen = ({
    players,
    isHost,
    replaying,
    error,
    onPlayAgain,
}: FinalRankingScreenProps) => {
    const podium = players.slice(0, PODIUM_ORDERS.length);
    const others = players.slice(PODIUM_ORDERS.length);
    const hostOnlyHintId = useId();

    return (
        <PageLayout
            headerButtons={[
                <Badge key="finished" variant="neutral">
                    <span className="lg:hidden">Terminé</span>
                    <span className="max-lg:hidden">Partie terminée</span>
                </Badge>,
                <Button
                    key="leave"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Quitter
                </Button>,
            ]}
            className="flex w-full flex-1 flex-col gap-5 lg:flex-row lg:gap-7"
        >
            <Card className="w-full flex-1 bg-white max-lg:border-0 max-lg:bg-transparent max-lg:py-0 max-lg:shadow-none">
                <CardContent className="flex h-full flex-col items-center gap-5 max-lg:px-0 lg:gap-6">
                    <h1 className="text-center break-words font-grotesque text-4xl font-extrabold leading-[1.1] tracking-[-0.02em] text-foreground lg:text-6xl">
                        {winnerTitle(players)}
                    </h1>
                    {podium.length > 0 && (
                        <ol
                            aria-label="Podium"
                            className="mt-auto flex items-end justify-center gap-2.5 lg:gap-4"
                        >
                            {podium.map((player, index) => (
                                <li
                                    key={player.id}
                                    className={cn(
                                        "flex w-26 flex-col items-center gap-1.5 lg:w-42 lg:gap-2",
                                        PODIUM_ORDERS[index],
                                    )}
                                >
                                    {index === 0 && (
                                        <img
                                            src="/blob/win.svg"
                                            alt=""
                                            className="size-16 select-none lg:size-24"
                                            draggable={false}
                                        />
                                    )}
                                    <PlayerAvatar nickname={player.nickname} color={player.color} />
                                    <p className="max-w-full truncate text-sm font-bold text-foreground lg:text-xl">
                                        {displayName(player)}
                                    </p>
                                    <p className="font-mono text-xs font-bold text-foreground lg:text-base">
                                        {formatPoints(player.total)}
                                    </p>
                                    <div
                                        className={cn(
                                            "flex w-full items-start justify-center rounded-base border-2 border-border pt-2 lg:pt-4",
                                            RANK_STEPS[
                                                Math.min(player.rank, RANK_STEPS.length) - 1
                                            ],
                                        )}
                                    >
                                        <span className="font-grotesque text-5xl font-extrabold leading-none text-foreground lg:text-7xl">
                                            {player.rank}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                    {others.length > 0 && (
                        <ol aria-label="Suite du classement" className="flex w-full flex-col gap-2">
                            {others.map((player) => (
                                <li
                                    key={player.id}
                                    className="flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-3 py-2"
                                >
                                    <span className="w-6 font-mono font-bold text-foreground">
                                        {player.rank}
                                    </span>
                                    <PlayerAvatar
                                        nickname={player.nickname}
                                        color={player.color}
                                        size="sm"
                                    />
                                    <span className="flex-1 truncate font-bold text-foreground">
                                        {displayName(player)}
                                    </span>
                                    <span className="font-mono text-sm font-bold text-foreground">
                                        {formatPoints(player.total)}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    )}
                </CardContent>
            </Card>
            <div className="flex w-full shrink-0 flex-col justify-end gap-3 lg:w-85">
                {error && <FormErrorBanner title="Impossible de rejouer" description={error} />}
                {!isHost && (
                    <p id={hostOnlyHintId} className="text-sm text-muted-foreground">
                        Seul l'hôte peut relancer une partie.
                    </p>
                )}
                <div className="flex flex-row-reverse gap-3 lg:flex-col">
                    <Button
                        type="button"
                        size="lg"
                        className="flex-1 text-base lg:w-full"
                        disabled={!isHost || replaying}
                        aria-describedby={isHost ? undefined : hostOnlyHintId}
                        onClick={onPlayAgain}
                    >
                        {replaying ? "Retour au lobby…" : "Rejouer"}
                    </Button>
                    <Button
                        type="button"
                        variant="neutral"
                        size="lg"
                        className="flex-1 text-base lg:w-full"
                        disabled={!isHost || replaying}
                        aria-describedby={isHost ? undefined : hostOnlyHintId}
                        onClick={onPlayAgain}
                    >
                        Retour au lobby
                    </Button>
                </div>
            </div>
        </PageLayout>
    );
};

export default FinalRankingScreen;

import { Laugh, Metronome, Rabbit, Target, Turtle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GAME_TITLE_LABELS, titleRevealDelayMs } from "@/lib/lobby/game-titles";
import { cn } from "@/lib/utils";
import type { GameTitleId } from "@/lib/ws/protocol";

const VARIANTS = {
    funniest: { Icon: Laugh, className: "bg-chart-3" },
    most_accurate: { Icon: Target, className: "bg-chart-4" },
    steadiest: { Icon: Metronome, className: "bg-chart-2" },
    latest: { Icon: Turtle, className: "bg-chart-5" },
    earliest: { Icon: Rabbit, className: "bg-chart-1" },
} as const satisfies Record<GameTitleId, unknown>;

type TitleBadgeProps = {
    title: GameTitleId;
    revealIndex: number;
};

const TitleBadge = ({ title, revealIndex }: TitleBadgeProps) => {
    const { Icon, className } = VARIANTS[title];
    return (
        <Badge
            className={cn(
                "max-w-full whitespace-normal text-center font-bold animate-in fade-in zoom-in-50 fill-mode-both duration-500 motion-reduce:animate-none",
                className,
            )}
            style={{ animationDelay: `${titleRevealDelayMs(revealIndex)}ms` }}
        >
            <Icon aria-hidden />
            {GAME_TITLE_LABELS[title]}
        </Badge>
    );
};

export default TitleBadge;

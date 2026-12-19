import { GAME_MODE_ICONS } from "@/lib/lobby/game-mode-icons";
import type { GameModeInfo } from "@/lib/lobby/game-modes";

const GameModeContent = ({ info }: { info: GameModeInfo }) => {
    const Icon = GAME_MODE_ICONS[info.id];
    return (
        <>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background">
                <Icon className="size-5" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-grotesque text-lg leading-tight font-extrabold text-foreground">
                    {info.label}
                </span>
                <span className="text-sm leading-snug text-foreground">{info.description}</span>
                <span className="mt-1 text-xs font-bold text-muted-foreground">{info.meta}</span>
            </span>
        </>
    );
};

export default GameModeContent;

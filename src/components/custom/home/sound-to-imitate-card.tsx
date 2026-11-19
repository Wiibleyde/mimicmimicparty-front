import Wheel from "@/components/custom/home/wheel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const WAVEFORM_HEIGHTS = [
    6, 51, 14, 16, 12, 31, 38, 37, 45, 18, 16, 8, 38, 11, 55, 22, 33, 12, 15, 31, 30, 52, 19, 36, 6,
    19, 13, 49, 29, 43,
];
const DESKTOP_ONLY_BARS_FROM_INDEX = 26;

const WHEEL_LABELS = Array.from({ length: 8 }, () => "");

const EFFECTS = [
    { label: "Saturé", color: "bg-chart-1", desktopOnly: false },
    { label: "Écho", color: "bg-chart-2", desktopOnly: false },
    { label: "Pitch", color: "bg-chart-3", desktopOnly: false },
    { label: "Découpé", color: "bg-chart-4", desktopOnly: true },
    { label: "Pet", color: "bg-chart-5", desktopOnly: false },
];

type SoundToImitateCardProps = {
    soundName: string;
    className?: string;
};

export default function SoundToImitateCard({
    soundName,
    className,
}: Readonly<SoundToImitateCardProps>) {
    return (
        <Card
            className={cn(
                "items-center gap-3 bg-secondary-background px-5 pt-4 pb-4.5 overflow-clip lg:gap-5 lg:px-8 lg:pt-7 lg:pb-8",
                className,
            )}
        >
            <p className="text-center font-mono text-xs font-bold uppercase leading-[1.3] tracking-[0.12em] text-muted-foreground">
                Son à imiter : {soundName}
            </p>
            <div
                className="flex items-center gap-1 [--bar-scale:0.73] lg:[--bar-scale:1]"
                aria-hidden="true"
            >
                {WAVEFORM_HEIGHTS.map((height, i) => (
                    <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                        key={i}
                        className={cn(
                            "w-1.25 shrink-0 rounded-[3px] bg-main lg:w-1.5",
                            i >= DESKTOP_ONLY_BARS_FROM_INDEX && "max-lg:hidden",
                        )}
                        style={{ height: `calc(${height}px * var(--bar-scale))` }}
                    />
                ))}
            </div>
            <Wheel labels={WHEEL_LABELS} className="h-auto w-38 shrink-0 lg:w-53" />
            <div className="flex w-full flex-wrap justify-center gap-1.5 lg:gap-2">
                {EFFECTS.map(({ label, color, desktopOnly }) => (
                    <Badge
                        key={label}
                        className={cn(
                            color,
                            "text-sm leading-[1.45] text-main-foreground",
                            desktopOnly && "max-lg:hidden",
                        )}
                    >
                        {label}
                    </Badge>
                ))}
            </div>
        </Card>
    );
}

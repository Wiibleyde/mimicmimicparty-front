import { cn } from "@/lib/utils";

type SoundWaveBarsProps = {
    heights: number[];
    barClassName: string;
    className?: string;
};

const SoundWaveBars = ({ heights, barClassName, className }: SoundWaveBarsProps) => (
    <div className={cn("flex items-center gap-1", className)} aria-hidden="true">
        {heights.map((height, index) => (
            <div
                // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                key={index}
                className={cn(
                    "shrink-0 origin-center animate-sound-wave rounded-[3px]",
                    barClassName,
                )}
                style={{ height, animationDelay: `${index * 0.12}s` }}
            />
        ))}
    </div>
);

export default SoundWaveBars;

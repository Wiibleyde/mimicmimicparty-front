import { SABOTAGES } from "@/components/custom/home/how-to-play-content";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function HowToPlaySabotages() {
    return (
        <div className="flex w-full flex-col items-start gap-2 rounded-base border-2 border-border bg-chart-5 px-4 py-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3.5 lg:py-3">
            <div className="flex flex-col gap-0.5 text-foreground">
                <p className="text-base font-bold leading-[1.5]">Les sabotages</p>
                <p className="hidden text-sm leading-[1.45] lg:block">
                    Ta prochaine prise peut revenir…
                </p>
            </div>
            <div className="flex w-full flex-wrap items-start gap-1.5 lg:w-auto lg:flex-1 lg:justify-end">
                {SABOTAGES.map(({ label, color, icon }) => (
                    <Badge
                        key={label}
                        className={cn("gap-2 px-3 py-1 text-base font-bold text-foreground", color)}
                    >
                        <img src={icon} alt="" className="size-[18px] max-w-none object-contain" />
                        {label}
                    </Badge>
                ))}
            </div>
        </div>
    );
}

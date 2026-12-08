import type { STEPS } from "@/components/custom/home/how-to-play-content";
import { cn } from "@/lib/utils";

type HowToPlayStepCardProps = (typeof STEPS)[number];

export default function HowToPlayStepCard({
    number,
    title,
    description,
    descriptionMobile,
    icon,
    color,
    rotation,
}: Readonly<HowToPlayStepCardProps>) {
    return (
        <div className="flex items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background p-2.5 lg:flex-col lg:items-start lg:p-4">
            <div
                className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border shadow-shadow lg:size-14",
                    color,
                    rotation,
                )}
            >
                <img
                    src={icon}
                    alt=""
                    className="size-5 max-w-none object-contain lg:size-7"
                    width={28}
                    height={28}
                />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-none">
                <div className="flex items-center gap-2">
                    <p className="font-mono text-xl font-bold text-muted-foreground">{number}</p>
                    <p className="font-grotesque text-xl font-bold text-foreground lg:text-2xl">
                        {title}
                    </p>
                </div>
                <p className="text-sm leading-[1.45] text-foreground lg:hidden">
                    {descriptionMobile}
                </p>
                <p className="hidden text-sm leading-[1.45] text-foreground lg:block">
                    {description}
                </p>
            </div>
        </div>
    );
}

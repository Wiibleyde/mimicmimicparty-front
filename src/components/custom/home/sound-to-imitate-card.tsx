import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ORIGINAL = [12, 30, 52, 44, 60, 38, 22, 48, 64, 56, 34, 18, 40, 58, 46, 28, 14, 8];
const IMITATION = [16, 24, 46, 50, 54, 30, 28, 42, 60, 44, 38, 24, 32, 52, 50, 20, 18, 10];

const Bars = ({ heights, className }: { heights: number[]; className: string }) => (
    <div className="flex h-16 items-center justify-between" aria-hidden>
        {heights.map((height, index) => (
            <span
                // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                key={index}
                className={cn("w-2 rounded-full", className)}
                style={{ height }}
            />
        ))}
    </div>
);

/** Aperçu d'une prise notée, pour montrer le principe du jeu dès l'accueil. */
export default function SoundToImitateCard({ className }: Readonly<{ className?: string }>) {
    return (
        <aside
            aria-label="Exemple : une chèvre en colère imitée à 87 sur 100"
            className={cn(
                "flex flex-col gap-4 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow lg:p-7",
                className,
            )}
        >
            <div className="flex flex-col gap-1">
                <p className="font-bold text-foreground">Chèvre en colère</p>
                <Bars heights={ORIGINAL} className="bg-chart-3" />
            </div>
            <div className="flex flex-col gap-1">
                <p className="font-bold text-foreground">Léa qui fait la chèvre</p>
                <Bars heights={IMITATION} className="bg-main" />
            </div>
            <div className="-mx-5 -mb-5 flex items-center justify-between gap-3 border-t-2 border-border bg-chart-2 px-5 py-4 lg:-mx-7 lg:-mb-7 lg:px-7">
                <div className="flex flex-col items-start gap-2">
                    <p className="font-grotesque text-foreground">
                        <span className="text-6xl leading-none font-extrabold">87</span>
                        <span className="text-xl font-medium"> /100</span>
                    </p>
                    <Badge variant="neutral" className="text-sm font-bold">
                        Imitation bluffante !
                    </Badge>
                </div>
                <img src="/blob/win.svg" alt="" className="size-28 select-none" draggable={false} />
            </div>
        </aside>
    );
}

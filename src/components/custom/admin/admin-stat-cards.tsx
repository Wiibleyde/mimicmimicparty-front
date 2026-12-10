import { cn } from "@/lib/utils";

const NO_VALUE = "-";

const STATS = [
    { label: "Joueurs connectés" },
    { label: "Salles en cours" },
    { label: "Signalements ouverts", className: "bg-chart-4" },
    { label: "Prises analysées / h" },
];

const AdminStatCards = () => (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
            <li
                key={stat.label}
                className={cn(
                    "flex flex-col gap-1 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow",
                    stat.className,
                )}
            >
                <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {stat.label}
                </span>
                <span className="font-grotesque text-4xl font-bold">{NO_VALUE}</span>
            </li>
        ))}
    </ul>
);

export default AdminStatCards;

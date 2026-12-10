import { cn } from "@/lib/utils";
import { adminLabelClassName, adminPanelClassName } from "./admin-styles";

const NO_VALUE = "-";

const STATS = [
    { label: "Joueurs connectés" },
    { label: "Salles en cours" },
    { label: "Signalements ouverts", className: "bg-chart-2" },
    { label: "Prises analysées / h" },
];

const AdminStatCards = () => (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
            <li
                key={stat.label}
                className={cn(adminPanelClassName, "flex flex-col gap-1 p-4", stat.className)}
            >
                <span className={adminLabelClassName}>{stat.label}</span>
                <span className="font-grotesque text-4xl font-bold">{NO_VALUE}</span>
            </li>
        ))}
    </ul>
);

export default AdminStatCards;

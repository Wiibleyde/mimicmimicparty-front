import { adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { Badge } from "@/components/ui/badge";
import { PACK_ACCESS_LABELS } from "@/lib/admin/pack-form";
import type { AdminPack } from "@/lib/api/admin-packs";
import { cn } from "@/lib/utils";

type AdminPackListProps = {
    packs: readonly AdminPack[];
    selectedId: string | null;
    onSelect: (packId: string) => void;
};

const AdminPackList = ({ packs, selectedId, onSelect }: AdminPackListProps) => (
    <ul className={cn(adminPanelClassName, "flex flex-col")}>
        {packs.length === 0 && <li className="px-4 py-6 text-muted-foreground">Aucun pack.</li>}
        {packs.map((pack) => (
            <li
                key={pack.id}
                className={cn(
                    "border-b-2 border-border last:border-b-0",
                    pack.id === selectedId && "bg-chart-2",
                )}
            >
                <button
                    type="button"
                    aria-pressed={pack.id === selectedId}
                    onClick={() => onSelect(pack.id)}
                    className="flex w-full flex-wrap items-center gap-2 px-4 py-3 text-left"
                >
                    <span className="min-w-0 flex-1 truncate font-bold">{pack.name}</span>
                    <span className="text-sm text-muted-foreground">
                        {pack.soundIds.length} {pack.soundIds.length > 1 ? "sons" : "son"}
                    </span>
                    <Badge className="bg-main">{PACK_ACCESS_LABELS[pack.accessType]}</Badge>
                    <Badge className={pack.published ? "bg-chart-4" : "bg-background"}>
                        {pack.published ? "Publié" : "Brouillon"}
                    </Badge>
                </button>
            </li>
        ))}
    </ul>
);

export default AdminPackList;

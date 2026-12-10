import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { Badge } from "@/components/ui/badge";
import {
    activeSoundCount,
    PACK_ACCESS_LABELS,
    type PackDraft,
    visibleInShop,
} from "@/lib/admin/pack-form";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { cn } from "@/lib/utils";

const NAME_PLACEHOLDER = "Nom du pack";

type AdminPackShopPreviewProps = {
    draft: PackDraft;
    catalogue: readonly AdminSound[];
    catalogueReady: boolean;
};

const AdminPackShopPreview = ({ draft, catalogue, catalogueReady }: AdminPackShopPreviewProps) => {
    const count = activeSoundCount(draft, catalogue);
    return (
        <section aria-label="Aperçu boutique" className="flex flex-col gap-2">
            <p className={adminLabelClassName}>Aperçu boutique</p>
            <div className={cn(adminPanelClassName, "flex items-center gap-4 p-4")}>
                <div
                    aria-hidden="true"
                    className="flex size-16 shrink-0 items-center justify-center rounded-base border-2 border-border bg-chart-2 font-grotesque text-2xl font-bold"
                >
                    {draft.name.trim().charAt(0).toUpperCase() || "?"}
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                    <p className="truncate font-grotesque text-lg font-bold">
                        {draft.name.trim() || NAME_PLACEHOLDER}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {catalogueReady
                            ? `${count} ${count > 1 ? "sons actifs" : "son actif"}`
                            : "Chargement des sons..."}
                    </p>
                    <Badge className={draft.accessType === "SHOP" ? "bg-chart-4" : "bg-main"}>
                        {PACK_ACCESS_LABELS[draft.accessType]}
                    </Badge>
                    {catalogueReady && !visibleInShop(draft, catalogue) && (
                        <p className="text-sm font-bold">Non visible en boutique</p>
                    )}
                </div>
            </div>
        </section>
    );
};

export default AdminPackShopPreview;

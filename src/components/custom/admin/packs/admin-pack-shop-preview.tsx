import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { Badge } from "@/components/ui/badge";
import { PACK_ACCESS_LABELS, type PackDraft } from "@/lib/admin/pack-form";
import { cn } from "@/lib/utils";

const NAME_PLACEHOLDER = "Nom du pack";

const AdminPackShopPreview = ({ draft }: { draft: PackDraft }) => {
    const count = draft.soundIds.length;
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
                        {count} {count > 1 ? "sons" : "son"}
                    </p>
                    <Badge className={draft.accessType === "SHOP" ? "bg-chart-4" : "bg-main"}>
                        {PACK_ACCESS_LABELS[draft.accessType]}
                    </Badge>
                </div>
            </div>
        </section>
    );
};

export default AdminPackShopPreview;

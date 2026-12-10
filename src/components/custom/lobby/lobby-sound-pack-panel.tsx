import { Badge } from "@/components/ui/badge";
import type { PublicPack } from "@/lib/api/packs";
import { isPackPlayable, packsLabel } from "@/lib/lobby/pack-selection";
import { cn } from "@/lib/utils";

type LobbySoundPackPanelProps = {
    packs: PublicPack[];
    selectedIds: string[];
    loading: boolean;
    failed: boolean;
    onToggle: (packId: string) => void;
    disabled?: boolean;
};

const PACKS_FAILED_MESSAGE =
    "Impossible de charger les packs. La partie utilisera tout le catalogue.";
const NO_PLAYABLE_PACK_MESSAGE = "Aucun pack jouable. La partie utilisera tout le catalogue.";

const LobbySoundPackPanel = ({
    packs,
    selectedIds,
    loading,
    failed,
    onToggle,
    disabled,
}: LobbySoundPackPanelProps) => (
    <div className="flex w-full flex-col gap-3.5">
        <div className="flex items-baseline justify-between gap-3">
            <p className="font-grotesque text-2xl font-bold text-foreground">Packs de sons</p>
            {packs.length > 0 && (
                <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                    {packsLabel(selectedIds.length)} sélectionné
                    {selectedIds.length > 1 ? "s" : ""}
                </p>
            )}
        </div>
        {loading && <p className="text-sm text-muted-foreground">Chargement des packs…</p>}
        {failed && <p className="text-sm text-muted-foreground">{PACKS_FAILED_MESSAGE}</p>}
        {!loading && !failed && !packs.some(isPackPlayable) && (
            <p className="text-sm text-muted-foreground">{NO_PLAYABLE_PACK_MESSAGE}</p>
        )}
        <div className="grid gap-2.5 sm:grid-cols-2">
            {packs.map((pack) => {
                const playable = isPackPlayable(pack);
                const selected = selectedIds.includes(pack.id);
                return (
                    <button
                        key={pack.id}
                        type="button"
                        disabled={disabled || !playable}
                        aria-pressed={selected}
                        onClick={() => onToggle(pack.id)}
                        className={cn(
                            "flex flex-col gap-1.5 rounded-base border-2 border-border px-4 py-3 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
                            !playable
                                ? "cursor-not-allowed bg-secondary-background opacity-50"
                                : selected
                                  ? "bg-chart-2 shadow-shadow"
                                  : "bg-secondary-background hover:bg-chart-2/30",
                        )}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <p className="font-grotesque text-xl font-bold text-foreground">
                                {pack.name}
                            </p>
                            {pack.accessType === "SHOP" && (
                                <Badge className="bg-background text-muted-foreground">
                                    Payant
                                </Badge>
                            )}
                        </div>
                        <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                            {pack.soundCount} son{pack.soundCount > 1 ? "s" : ""}
                        </p>
                    </button>
                );
            })}
        </div>
    </div>
);

export default LobbySoundPackPanel;

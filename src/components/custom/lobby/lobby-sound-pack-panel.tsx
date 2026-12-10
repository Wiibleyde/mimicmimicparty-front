import type { PublicPack } from "@/lib/api/packs";
import { isPackPlayable, packsLabel } from "@/lib/lobby/pack-selection";
import LobbySoundPackCard from "./lobby-sound-pack-card";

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
const CATALOGUE_HINT = "Aucun pack coché : la partie utilisera tout le catalogue.";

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
            {selectedIds.length > 0 && (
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
            {packs.map((pack) => (
                <LobbySoundPackCard
                    key={pack.id}
                    pack={pack}
                    selected={selectedIds.includes(pack.id)}
                    disabled={disabled}
                    onToggle={() => onToggle(pack.id)}
                />
            ))}
        </div>
        {selectedIds.length === 0 && packs.some(isPackPlayable) && (
            <p className="text-sm text-muted-foreground">{CATALOGUE_HINT}</p>
        )}
    </div>
);

export default LobbySoundPackPanel;

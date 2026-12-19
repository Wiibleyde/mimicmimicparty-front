import { Button } from "@/components/ui/button";
import {
    isPackPlayable,
    type LobbyPack,
    packsLabel,
    unknownPackIds,
} from "@/lib/lobby/pack-selection";
import LobbySoundPackCard from "./lobby-sound-pack-card";

type LobbySoundPackPanelProps = {
    packs: LobbyPack[];
    selectedIds: string[];
    loading: boolean;
    failed: boolean;
    personalFailed?: boolean;
    onToggle: (packId: string) => void;
    disabled?: boolean;
};

const PACKS_FAILED_MESSAGE = "Impossible de charger les packs.";
const PERSONAL_PACKS_FAILED_MESSAGE = "Impossible de charger tes packs et ceux de tes amis.";
const NO_PLAYABLE_PACK_MESSAGE = "Aucun pack jouable.";
const UNKNOWN_PACK_MESSAGE = "Un pack choisi n'est pas accessible avec ton compte.";
const UNLOADED_PACK_MESSAGE = "Un pack choisi n'a pas pu être chargé.";
const CATALOGUE_HINT = "Aucun pack coché : la partie utilisera tout le catalogue.";

const LobbySoundPackPanel = ({
    packs,
    selectedIds,
    loading,
    failed,
    personalFailed,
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
        {personalFailed && (
            <p className="text-sm text-muted-foreground">{PERSONAL_PACKS_FAILED_MESSAGE}</p>
        )}
        {!loading && !failed && !packs.some(isPackPlayable) && (
            <p className="text-sm text-muted-foreground">{NO_PLAYABLE_PACK_MESSAGE}</p>
        )}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
        {!loading &&
            unknownPackIds(packs, selectedIds).map((packId) => (
                <div key={packId} className="flex items-center justify-between gap-3 text-sm">
                    <p>{failed || personalFailed ? UNLOADED_PACK_MESSAGE : UNKNOWN_PACK_MESSAGE}</p>
                    <Button
                        size="xs"
                        variant="neutral"
                        aria-label="Retirer ce pack de la sélection"
                        disabled={disabled}
                        onClick={() => onToggle(packId)}
                    >
                        Retirer
                    </Button>
                </div>
            ))}
        {!loading && selectedIds.length === 0 && (
            <p className="text-sm text-muted-foreground">{CATALOGUE_HINT}</p>
        )}
    </div>
);

export default LobbySoundPackPanel;

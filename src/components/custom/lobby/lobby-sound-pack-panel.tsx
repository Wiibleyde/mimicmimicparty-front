import { Shuffle } from "lucide-react";
import SectionTitle from "@/components/custom/section-title";
import { Button } from "@/components/ui/button";
import {
    isPackPlayable,
    type LobbyPack,
    packsLabel,
    unknownPackIds,
} from "@/lib/lobby/pack-selection";
import { cn } from "@/lib/utils";
import LobbySoundPackCard from "./lobby-sound-pack-card";

type LobbySoundPackPanelProps = {
    packs: LobbyPack[];
    selectedIds: string[];
    loading: boolean;
    failed: boolean;
    personalFailed?: boolean;
    onToggle: (packId: string) => void;
    onClear: () => void;
    disabled?: boolean;
};

const PACKS_FAILED_MESSAGE = "Impossible de charger les packs.";
const PERSONAL_PACKS_FAILED_MESSAGE = "Impossible de charger tes packs et ceux de tes amis.";
const NO_PLAYABLE_PACK_MESSAGE =
    "Aucun pack pour l'instant : la partie pioche dans tout le catalogue.";
const UNKNOWN_PACK_MESSAGE = "Un pack choisi n'est pas accessible avec ton compte.";
const UNLOADED_PACK_MESSAGE = "Un pack choisi n'a pas pu être chargé.";

const LobbySoundPackPanel = ({
    packs,
    selectedIds,
    loading,
    failed,
    personalFailed,
    onToggle,
    onClear,
    disabled,
}: LobbySoundPackPanelProps) => (
    <section className="flex w-full flex-col gap-3">
        <SectionTitle
            aside={selectedIds.length > 0 && `${packsLabel(selectedIds.length)} au choix`}
        >
            Sons de la partie
        </SectionTitle>
        {loading && <p className="text-sm text-muted-foreground">Chargement des packs…</p>}
        {failed && <p className="text-sm text-muted-foreground">{PACKS_FAILED_MESSAGE}</p>}
        {personalFailed && (
            <p className="text-sm text-muted-foreground">{PERSONAL_PACKS_FAILED_MESSAGE}</p>
        )}
        {!loading && !failed && !packs.some(isPackPlayable) && (
            <p className="text-sm text-muted-foreground">{NO_PLAYABLE_PACK_MESSAGE}</p>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
                type="button"
                aria-pressed={selectedIds.length === 0}
                disabled={disabled || loading}
                onClick={onClear}
                className={cn(
                    "flex items-center gap-3 rounded-base border-2 border-border p-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:col-span-2",
                    selectedIds.length === 0
                        ? "bg-chart-2 shadow-shadow"
                        : "bg-secondary-background hover:bg-chart-2/30",
                )}
            >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background">
                    <Shuffle className="size-5" aria-hidden />
                </span>
                <span className="flex flex-col">
                    <span className="font-bold text-foreground">Tous les sons</span>
                    <span className="text-sm text-muted-foreground">
                        Un mélange de tout le catalogue, ou choisis un ou plusieurs packs.
                    </span>
                </span>
            </button>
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
    </section>
);

export default LobbySoundPackPanel;

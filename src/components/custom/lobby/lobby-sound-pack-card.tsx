import PackCover from "@/components/custom/pack-cover";
import PreviewButton from "@/components/custom/preview-button";
import { Badge } from "@/components/ui/badge";
import { isPackPlayable, type LobbyPack } from "@/lib/lobby/pack-selection";
import { soundCountLabel } from "@/lib/packs/sound-count";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";

type LobbySoundPackCardProps = {
    pack: LobbyPack;
    selected: boolean;
    disabled?: boolean;
    onToggle: () => void;
};

const LobbySoundPackCard = ({ pack, selected, disabled, onToggle }: LobbySoundPackCardProps) => {
    const label = pack.ownerLabel ? `${pack.name} (${pack.ownerLabel})` : pack.name;
    const selectable = selected || isPackPlayable(pack);

    return (
        <div
            className={cn(
                "flex flex-wrap items-center justify-end gap-3 rounded-base border-2 border-border p-2.5 transition-colors",
                !selectable
                    ? "bg-secondary-background opacity-50"
                    : selected
                      ? "bg-chart-2 shadow-shadow"
                      : "bg-secondary-background hover:bg-chart-2/30",
            )}
        >
            <button
                type="button"
                disabled={disabled || !selectable}
                aria-pressed={selected}
                aria-label={label}
                onClick={onToggle}
                className="flex min-w-0 flex-1 basis-48 items-center gap-3 rounded-base text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed"
            >
                <PackCover name={pack.name} coverUrl={pack.coverUrl} />
                <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="truncate font-grotesque text-xl font-bold text-foreground">
                            {pack.name}
                        </span>
                        {pack.accessType === "SHOP" && (
                            <Badge className="bg-background text-muted-foreground">
                                {pack.owned ? "Boutique" : "Verrouillé"}
                            </Badge>
                        )}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                        {soundCountLabel(pack.soundCount)}
                        {pack.ownerLabel && ` - ${pack.ownerLabel}`}
                    </span>
                </span>
            </button>
            <div className="flex items-center gap-3">
                {pack.accessType === "SHOP" && !pack.owned && (
                    <a
                        href={paths.shop}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Obtenir ${label} dans la boutique (nouvel onglet)`}
                        className="rounded-base border-2 border-border bg-background px-2 py-1 text-xs font-bold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                    >
                        Boutique
                    </a>
                )}
                <PreviewButton name={label} previewUrl={pack.previewUrl} />
            </div>
        </div>
    );
};

export default LobbySoundPackCard;

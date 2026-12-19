import { Check } from "lucide-react";
import PackCover from "@/components/custom/pack-cover";
import PreviewButton from "@/components/custom/preview-button";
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
    const locked = pack.accessType === "SHOP" && !pack.owned;

    return (
        <div
            className={cn(
                "flex items-center gap-2 rounded-base border-2 border-border p-2.5 transition-colors",
                selected
                    ? "bg-chart-2 shadow-shadow"
                    : "bg-secondary-background has-[button:enabled:hover]:bg-chart-2/30",
            )}
        >
            <button
                type="button"
                disabled={disabled || !selectable}
                aria-pressed={selected}
                aria-label={label}
                onClick={onToggle}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-base text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {selected ? (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-base border-2 border-border bg-chart-4">
                        <Check className="size-6" strokeWidth={3} aria-hidden />
                    </span>
                ) : (
                    <PackCover name={pack.name} coverUrl={pack.coverUrl} className="size-11" />
                )}
                <span className="flex min-w-0 flex-col">
                    <span className="truncate font-bold text-foreground" title={pack.name}>
                        {pack.name}
                    </span>
                    <span className="truncate text-sm text-muted-foreground">
                        {soundCountLabel(pack.soundCount)}
                        {pack.ownerLabel && ` · ${pack.ownerLabel}`}
                    </span>
                </span>
            </button>
            {locked && (
                <a
                    href={paths.shop}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Obtenir ${label} dans la boutique (nouvel onglet)`}
                    className="rounded-base border-2 border-border bg-background px-2 py-1 text-xs font-bold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                >
                    Obtenir
                </a>
            )}
            <PreviewButton name={label} previewUrl={pack.previewUrl} />
        </div>
    );
};

export default LobbySoundPackCard;

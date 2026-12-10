import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import type { PublicPack } from "@/lib/api/packs";
import { apiUrl } from "@/lib/api/url";
import { isPackPlayable } from "@/lib/lobby/pack-selection";
import { cn } from "@/lib/utils";

type LobbySoundPackCardProps = {
    pack: PublicPack;
    selected: boolean;
    disabled?: boolean;
    onToggle: () => void;
};

const LobbySoundPackCard = ({ pack, selected, disabled, onToggle }: LobbySoundPackCardProps) => {
    const preview = useAudioPlayer(apiUrl(pack.previewUrl));
    const playable = isPackPlayable(pack);

    return (
        <div
            className={cn(
                "flex items-center gap-3 rounded-base border-2 border-border p-2.5 transition-colors",
                !playable
                    ? "bg-secondary-background opacity-50"
                    : selected
                      ? "bg-chart-2 shadow-shadow"
                      : "bg-secondary-background hover:bg-chart-2/30",
            )}
        >
            <button
                type="button"
                disabled={disabled || !playable}
                aria-pressed={selected}
                aria-label={pack.name}
                onClick={onToggle}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-base text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed"
            >
                {pack.coverUrl ? (
                    <img
                        src={apiUrl(pack.coverUrl)}
                        alt=""
                        className="size-14 shrink-0 rounded-base border-2 border-border object-cover"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className="flex size-14 shrink-0 items-center justify-center rounded-base border-2 border-border bg-chart-2 font-grotesque text-2xl font-bold"
                    >
                        {pack.name.trim().charAt(0).toUpperCase() || "?"}
                    </div>
                )}
                <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex items-center gap-2">
                        <span className="truncate font-grotesque text-xl font-bold text-foreground">
                            {pack.name}
                        </span>
                        {pack.accessType === "SHOP" && (
                            <Badge className="bg-background text-muted-foreground">Payant</Badge>
                        )}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                        {pack.soundCount} son{pack.soundCount > 1 ? "s" : ""}
                    </span>
                </span>
            </button>
            <Button
                type="button"
                size="xs"
                variant="neutral"
                aria-label={`${preview.isPlaying ? "Arrêter" : "Écouter"} l'aperçu de ${pack.name}`}
                disabled={preview.status === "error"}
                onClick={preview.toggle}
            >
                {preview.isPlaying ? "Stop" : "Écouter"}
            </Button>
        </div>
    );
};

export default LobbySoundPackCard;

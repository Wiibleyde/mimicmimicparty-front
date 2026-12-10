import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import type { AdminSound } from "@/lib/api/admin-sounds";

type AdminPackSoundListProps = {
    soundIds: readonly string[];
    catalogue: readonly AdminSound[];
    catalogueReady: boolean;
    onMove: (index: number, offset: -1 | 1) => void;
    onRemove: (soundId: string) => void;
};

const AdminPackSoundList = ({
    soundIds,
    catalogue,
    catalogueReady,
    onMove,
    onRemove,
}: AdminPackSoundListProps) => (
    <section aria-label="Sons du pack" className="flex flex-col gap-2">
        <p className={adminLabelClassName}>Sons du pack ({soundIds.length})</p>
        {soundIds.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun son dans ce pack.</p>
        ) : (
            <ol className="flex flex-col gap-1">
                {soundIds.map((soundId, index) => {
                    const sound = catalogue.find((candidate) => candidate.id === soundId);
                    const name = sound?.name ?? (catalogueReady ? "Son inconnu" : "Chargement...");
                    return (
                        <li
                            key={soundId}
                            className="flex items-center gap-2 rounded-base border-2 border-border bg-background px-3 py-1"
                        >
                            <span className="w-6 text-sm text-muted-foreground">{index + 1}.</span>
                            <span className="min-w-0 flex-1 truncate font-bold">{name}</span>
                            {sound && !sound.active && (
                                <span className="text-xs text-muted-foreground">Inactif</span>
                            )}
                            <Button
                                size="xs"
                                variant="neutral"
                                aria-label={`Monter ${name}`}
                                disabled={index === 0}
                                onClick={() => onMove(index, -1)}
                            >
                                ↑
                            </Button>
                            <Button
                                size="xs"
                                variant="neutral"
                                aria-label={`Descendre ${name}`}
                                disabled={index === soundIds.length - 1}
                                onClick={() => onMove(index, 1)}
                            >
                                ↓
                            </Button>
                            <Button
                                size="xs"
                                variant="neutral"
                                aria-label={`Retirer ${name}`}
                                onClick={() => onRemove(soundId)}
                            >
                                Retirer
                            </Button>
                        </li>
                    );
                })}
            </ol>
        )}
    </section>
);

export default AdminPackSoundList;

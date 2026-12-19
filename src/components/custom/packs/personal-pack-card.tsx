import { useId, useState } from "react";
import ConfirmButton from "@/components/custom/confirm-button";
import PackCover from "@/components/custom/pack-cover";
import { Button } from "@/components/ui/button";
import { usePersonalPackActions } from "@/hooks/packs/use-personal-packs";
import { PACK_NAME_MAX_LENGTH } from "@/lib/admin/pack-form";
import type { PersonalPack } from "@/lib/api/personal-packs";
import { soundCountLabel } from "@/lib/packs/sound-count";
import PackSharePanel from "./pack-share-panel";
import PackSoundsPanel from "./pack-sounds-panel";
import PackTextForm from "./pack-text-form";

const PersonalPackCard = ({ pack }: { pack: PersonalPack }) => {
    const editorId = useId();
    const [editing, setEditing] = useState(false);
    const actions = usePersonalPackActions(pack.id);
    const inactiveCount = pack.soundIds.length - pack.activeSoundCount;

    return (
        <li className="flex flex-col gap-4 rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow">
            <div className="flex flex-wrap items-center justify-end gap-3">
                <PackCover name={pack.name} />
                <div className="flex min-w-32 flex-1 flex-col">
                    <span className="truncate text-lg font-bold">{pack.name}</span>
                    <span className="text-sm text-muted-foreground">
                        {soundCountLabel(pack.soundIds.length)}
                        {inactiveCount > 0 && ` dont ${inactiveCount} indisponible(s)`}
                    </span>
                </div>
                <Button
                    size="xs"
                    variant="neutral"
                    aria-label={`${editing ? "Fermer" : "Modifier"} ${pack.name}`}
                    aria-expanded={editing}
                    aria-controls={editing ? editorId : undefined}
                    onClick={() => setEditing(!editing)}
                >
                    {editing ? "Fermer" : "Modifier"}
                </Button>
                <ConfirmButton
                    label="Supprimer"
                    target={pack.name}
                    disabled={actions.remove.isPending}
                    onConfirm={() => actions.remove.mutate()}
                />
            </div>
            {editing && (
                <div id={editorId} className="flex flex-col gap-5">
                    <PackTextForm
                        label="Nom du pack"
                        submitLabel="Renommer"
                        maxLength={PACK_NAME_MAX_LENGTH}
                        initialValue={pack.name}
                        mutation={actions.rename}
                    />
                    <PackSharePanel pack={pack} actions={actions} />
                    <PackSoundsPanel pack={pack} changeSounds={actions.changeSounds} />
                </div>
            )}
        </li>
    );
};

export default PersonalPackCard;

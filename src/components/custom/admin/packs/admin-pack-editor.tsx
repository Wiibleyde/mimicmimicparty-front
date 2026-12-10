import { type FormEvent, useId, useState } from "react";
import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useAdminPackLibrary } from "@/hooks/admin/use-admin-pack-library";
import {
    PACK_ACCESS_LABELS,
    PACK_ACCESS_OPTIONS,
    PACK_NAME_MAX_LENGTH,
    packDirty,
    packDraft,
    packNameValid,
} from "@/lib/admin/pack-form";
import { addSound, moveSound, removeSound } from "@/lib/admin/pack-sounds";
import type { AdminPack } from "@/lib/api/admin-packs";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { cn } from "@/lib/utils";
import AdminPackShopPreview from "./admin-pack-shop-preview";
import AdminPackSoundList from "./admin-pack-sound-list";
import AdminPackSoundPicker from "./admin-pack-sound-picker";

type AdminPackEditorProps = {
    pack: AdminPack;
    catalogue: readonly AdminSound[];
    catalogueReady: boolean;
    save: ReturnType<typeof useAdminPackLibrary>["save"];
};

const AdminPackEditor = ({ pack, catalogue, catalogueReady, save }: AdminPackEditorProps) => {
    const nameId = useId();
    const [draft, setDraft] = useState(() => packDraft(pack));
    const dirty = packDirty(pack, draft);
    const saveError = save.variables?.pack.id === pack.id ? save.error : null;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        save.mutate({ pack, draft });
    };

    return (
        <form
            onSubmit={submit}
            aria-label={`Modifier le pack ${pack.name}`}
            className={cn(adminPanelClassName, "flex flex-col gap-4 p-5")}
        >
            <AdminPackShopPreview
                draft={draft}
                catalogue={catalogue}
                catalogueReady={catalogueReady}
            />
            <div className="flex flex-col gap-2">
                <Label htmlFor={nameId} className={adminLabelClassName}>
                    Nom
                </Label>
                <Input
                    id={nameId}
                    value={draft.name}
                    required
                    maxLength={PACK_NAME_MAX_LENGTH}
                    onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                />
            </div>
            <fieldset className="flex flex-col gap-2">
                <legend className={adminLabelClassName}>Accès</legend>
                <div className="flex gap-2">
                    {PACK_ACCESS_OPTIONS.map((accessType) => (
                        <Button
                            key={accessType}
                            type="button"
                            size="xs"
                            variant={accessType === draft.accessType ? "default" : "neutral"}
                            aria-pressed={accessType === draft.accessType}
                            onClick={() => setDraft({ ...draft, accessType })}
                        >
                            {PACK_ACCESS_LABELS[accessType]}
                        </Button>
                    ))}
                </div>
            </fieldset>
            <Button
                type="button"
                variant="neutral"
                aria-pressed={draft.published}
                onClick={() => setDraft({ ...draft, published: !draft.published })}
            >
                {draft.published ? "Publié : dépublier" : "Non publié : publier"}
            </Button>
            <AdminPackSoundList
                soundIds={draft.soundIds}
                catalogue={catalogue}
                catalogueReady={catalogueReady}
                onMove={(index, offset) =>
                    setDraft({ ...draft, soundIds: moveSound(draft.soundIds, index, offset) })
                }
                onRemove={(soundId) =>
                    setDraft({ ...draft, soundIds: removeSound(draft.soundIds, soundId) })
                }
            />
            <AdminPackSoundPicker
                catalogue={catalogue}
                catalogueReady={catalogueReady}
                excludedIds={draft.soundIds}
                onAdd={(soundId) =>
                    setDraft({ ...draft, soundIds: addSound(draft.soundIds, soundId) })
                }
            />
            {saveError && (
                <p role="alert" className="text-sm text-red-600">
                    {saveError.message}
                </p>
            )}
            <Button type="submit" disabled={!dirty || !packNameValid(draft.name) || save.isPending}>
                {save.isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
        </form>
    );
};

export default AdminPackEditor;

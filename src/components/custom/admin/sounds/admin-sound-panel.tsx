import { type FormEvent, useState } from "react";
import AdminErrorText from "@/components/custom/admin/admin-error-text";
import {
    adminFormPanelClassName,
    adminLabelClassName,
} from "@/components/custom/admin/admin-styles";
import TextField from "@/components/custom/text-field";
import { Button } from "@/components/ui/button";
import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { useSoundPanelActions } from "@/hooks/admin/use-sound-panel-actions";
import { soundFormValues, soundPatch } from "@/lib/admin/sound-form";
import type { AdminSound } from "@/lib/api/admin-sounds";
import AdminSoundPreview from "./admin-sound-preview";

type AdminSoundPanelProps = {
    sound: AdminSound;
    update: ReturnType<typeof useAdminSounds>["update"];
    regenerate: ReturnType<typeof useAdminSounds>["regenerate"];
};

const AdminSoundPanel = ({ sound, update, regenerate }: AdminSoundPanelProps) => {
    const [values, setValues] = useState(() => soundFormValues(sound));
    const actions = useSoundPanelActions(sound, { update, regenerate });
    const patch = soundPatch(sound, values);
    const dirty = Object.keys(patch).length > 0;
    const field = (key: keyof typeof values) => ({
        value: values[key],
        onChange: (value: string) => setValues({ ...values, [key]: value }),
    });
    const save = (event: FormEvent) => {
        event.preventDefault();
        actions.save(patch);
    };

    return (
        <form
            onSubmit={save}
            aria-label={`Modifier ${sound.name}`}
            className={adminFormPanelClassName}
        >
            <h2 className="font-grotesque text-xl font-bold">{sound.name}</h2>
            <AdminSoundPreview sound={sound} />
            <TextField
                labelClassName={adminLabelClassName}
                label="Nom"
                {...field("name")}
                required
            />
            <TextField
                labelClassName={adminLabelClassName}
                label="Alias"
                {...field("aliases")}
                placeholder="Séparés par des virgules"
            />
            <TextField
                labelClassName={adminLabelClassName}
                label="Catégorie"
                {...field("category")}
            />
            <p className={adminLabelClassName}>Packs</p>
            <p className="text-sm">{sound.packs.map((pack) => pack.name).join(", ") || "Aucun"}</p>
            {actions.errorMessage && <AdminErrorText message={actions.errorMessage} />}
            <Button
                type="button"
                variant="neutral"
                disabled={actions.busy}
                onClick={actions.regenerate}
            >
                {actions.regenerating ? "Analyse en cours..." : "Régénérer les features"}
            </Button>
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="neutral"
                    className="flex-1"
                    disabled={actions.busy}
                    onClick={() => actions.save({ active: !sound.active })}
                >
                    {sound.active ? "Désactiver" : "Activer"}
                </Button>
                <Button type="submit" className="flex-1" disabled={!dirty || actions.busy}>
                    Enregistrer
                </Button>
            </div>
        </form>
    );
};

export default AdminSoundPanel;

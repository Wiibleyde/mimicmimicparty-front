import { type FormEvent, useId, useState } from "react";
import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { soundFormValues, soundPatch } from "@/lib/admin/sound-form";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { cn } from "@/lib/utils";
import AdminSoundPreview from "./admin-sound-preview";

type AdminSoundPanelProps = {
    sound: AdminSound;
    update: ReturnType<typeof useAdminSounds>["update"];
    regenerate: ReturnType<typeof useAdminSounds>["regenerate"];
};

const AdminSoundPanel = ({ sound, update, regenerate }: AdminSoundPanelProps) => {
    const ids = { name: useId(), aliases: useId(), category: useId() };
    const [values, setValues] = useState(() => soundFormValues(sound));
    const patch = soundPatch(sound, values);
    const dirty = Object.keys(patch).length > 0;
    const field = (key: keyof typeof values) => ({
        id: ids[key],
        value: values[key],
        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
            setValues({ ...values, [key]: event.target.value }),
    });
    const save = (event: FormEvent) => {
        event.preventDefault();
        update.mutate({ id: sound.id, patch });
    };

    return (
        <form
            onSubmit={save}
            aria-label={`Modifier ${sound.name}`}
            className={cn(adminPanelClassName, "flex flex-col gap-3 p-5")}
        >
            <h2 className="font-grotesque text-xl font-bold">{sound.name}</h2>
            <AdminSoundPreview sound={sound} />
            <Label htmlFor={ids.name} className={adminLabelClassName}>
                Nom
            </Label>
            <Input {...field("name")} required />
            <Label htmlFor={ids.aliases} className={adminLabelClassName}>
                Alias
            </Label>
            <Input {...field("aliases")} placeholder="Séparés par des virgules" />
            <Label htmlFor={ids.category} className={adminLabelClassName}>
                Catégorie
            </Label>
            <Input {...field("category")} />
            <p className={adminLabelClassName}>Packs</p>
            <p className="text-sm">{sound.packs.map((pack) => pack.name).join(", ") || "Aucun"}</p>
            {(update.isError || regenerate.isError) && (
                <p role="alert" className="text-sm text-red-600">
                    {update.error?.message ?? regenerate.error?.message}
                </p>
            )}
            <Button
                type="button"
                variant="neutral"
                disabled={regenerate.isPending}
                onClick={() => regenerate.mutate(sound.id)}
            >
                {regenerate.isPending ? "Analyse en cours..." : "Régénérer les features"}
            </Button>
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="neutral"
                    className="flex-1"
                    disabled={update.isPending}
                    onClick={() =>
                        update.mutate({ id: sound.id, patch: { active: !sound.active } })
                    }
                >
                    {sound.active ? "Désactiver" : "Activer"}
                </Button>
                <Button type="submit" className="flex-1" disabled={!dirty || update.isPending}>
                    Enregistrer
                </Button>
            </div>
        </form>
    );
};

export default AdminSoundPanel;

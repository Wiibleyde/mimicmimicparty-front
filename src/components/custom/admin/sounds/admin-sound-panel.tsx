import { type FormEvent, useId, useState } from "react";
import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { soundFormValues, soundPatch } from "@/lib/admin/sound-form";
import type { AdminSound } from "@/lib/api/admin-sounds";
import AdminSoundPreview from "./admin-sound-preview";

type AdminSoundPanelProps = {
    sound: AdminSound;
    update: ReturnType<typeof useAdminSounds>["update"];
};

const AdminSoundPanel = ({ sound, update }: AdminSoundPanelProps) => {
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
        <Card size="sm" className="w-full bg-secondary-background">
            <CardHeader>
                <CardTitle
                    role="heading"
                    aria-level={2}
                    className="font-grotesque text-xl font-bold"
                >
                    {sound.name}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form
                    onSubmit={save}
                    aria-label={`Modifier ${sound.name}`}
                    className="flex flex-col gap-3"
                >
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
                    {update.isError && (
                        <p role="alert" className="text-sm text-red-600">
                            {update.error.message}
                        </p>
                    )}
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
                        <Button
                            type="submit"
                            className="flex-1"
                            disabled={!dirty || update.isPending}
                        >
                            Enregistrer
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

export default AdminSoundPanel;

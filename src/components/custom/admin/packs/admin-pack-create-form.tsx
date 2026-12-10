import { type FormEvent, useId, useState } from "react";
import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useAdminPackLibrary } from "@/hooks/admin/use-admin-pack-library";
import { PACK_NAME_MAX_LENGTH, packNameValid } from "@/lib/admin/pack-form";
import type { AdminPack } from "@/lib/api/admin-packs";

type AdminPackCreateFormProps = {
    create: ReturnType<typeof useAdminPackLibrary>["create"];
    onCreated: (pack: AdminPack) => void;
};

const AdminPackCreateForm = ({ create, onCreated }: AdminPackCreateFormProps) => {
    const nameId = useId();
    const [name, setName] = useState("");

    const submit = (event: FormEvent) => {
        event.preventDefault();
        create.mutate(
            { name: name.trim(), accessType: "FREE" },
            {
                onSuccess: (pack) => {
                    setName("");
                    onCreated(pack);
                },
            },
        );
    };

    return (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-1">
                <Label htmlFor={nameId} className={adminLabelClassName}>
                    Nouveau pack
                </Label>
                <Input
                    id={nameId}
                    value={name}
                    placeholder="Nom du pack"
                    maxLength={PACK_NAME_MAX_LENGTH}
                    onChange={(event) => setName(event.target.value)}
                />
            </div>
            <Button type="submit" disabled={!packNameValid(name) || create.isPending}>
                Créer
            </Button>
            {create.error && (
                <p role="alert" className="w-full text-sm text-red-600">
                    {create.error.message}
                </p>
            )}
        </form>
    );
};

export default AdminPackCreateForm;

import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useProfileActions } from "@/hooks/profile/use-profile";
import { validatePseudo } from "@/lib/auth/auth-validation";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

type ProfilePseudoFormProps = {
    pseudo: string;
    mutation: ReturnType<typeof useProfileActions>["pseudo"];
};

const ProfilePseudoForm = ({ pseudo, mutation }: ProfilePseudoFormProps) => {
    const fieldId = useId();
    const [value, setValue] = useState(pseudo);
    const [fieldError, setFieldError] = useState<string>();
    const [saved, setSaved] = useState(false);
    const error = fieldError ?? (mutation.isError ? mutation.error.message : undefined);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const trimmed = value.trim();
        const invalid = validatePseudo(trimmed);
        setFieldError(invalid);
        setSaved(false);
        if (invalid) return;
        mutation.mutate(trimmed, {
            onSuccess: (account) => {
                setValue(account.pseudo);
                setSaved(true);
            },
        });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-1.5">
            <Label htmlFor={fieldId}>Pseudo</Label>
            <div className="flex gap-3">
                <Input
                    id={fieldId}
                    value={value}
                    maxLength={PSEUDO_MAX_LENGTH}
                    onChange={(event) => setValue(event.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={`${fieldId}-status`}
                    className="h-12 min-w-0 flex-1 text-base md:h-10"
                />
                <Button
                    type="submit"
                    className="h-12 md:h-10"
                    disabled={mutation.isPending || value.trim() === pseudo}
                >
                    Enregistrer
                </Button>
            </div>
            <p
                id={`${fieldId}-status`}
                role={error ? "alert" : "status"}
                className={error ? "text-sm text-main" : "text-sm text-muted-foreground"}
            >
                {error ?? (saved && "Pseudo enregistré.")}
            </p>
        </form>
    );
};

export default ProfilePseudoForm;

import { type FormEvent, useState } from "react";
import { type AuthFailure, mapAuthError } from "@/lib/auth/auth-errors";
import type { FieldErrors, RegisterField } from "@/lib/auth/auth-validation";

type UseAuthFormOptions = {
    validate: () => FieldErrors<RegisterField>;
    submit: () => Promise<unknown>;
    onSuccess: () => void;
};

export const useAuthForm = ({ validate, submit, onSuccess }: UseAuthFormOptions) => {
    const [errors, setErrors] = useState<AuthFailure>({ banner: "", fields: {} });
    const [pending, setPending] = useState(false);

    const clearFieldError = (field: RegisterField) =>
        setErrors((current) => ({ banner: "", fields: { ...current.fields, [field]: undefined } }));

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (pending) return;

        const invalid = validate();
        if (Object.keys(invalid).length > 0) {
            setErrors({ banner: "", fields: invalid });
            return;
        }

        setErrors({ banner: "", fields: {} });
        setPending(true);
        try {
            await submit();
            onSuccess();
        } catch (error) {
            setErrors(mapAuthError(error));
            setPending(false);
        }
    };

    return { errors, pending, clearFieldError, handleSubmit };
};

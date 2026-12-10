import { useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import { validateRegistration } from "@/lib/auth/auth-validation";

export const useRegisterForm = (initialPseudo: string) => {
    const { register } = useAuth();
    const [pseudo, setPseudo] = useState(initialPseudo);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [created, setCreated] = useState(false);
    const form = useAuthForm({
        validate: () => validateRegistration(pseudo.trim(), email.trim(), password, termsAccepted),
        submit: () => register({ pseudo: pseudo.trim(), email: email.trim(), password }),
        onSuccess: () => setCreated(true),
    });

    return {
        ...form,
        pseudo,
        email,
        password,
        termsAccepted,
        created,
        setPseudo,
        setEmail,
        setPassword,
        setTermsAccepted,
    };
};

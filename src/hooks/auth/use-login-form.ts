import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import { validateLogin } from "@/lib/auth/auth-validation";

export const useLoginForm = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const form = useAuthForm({
        validate: () => validateLogin(email.trim(), password),
        submit: () => login({ email: email.trim(), password }),
        onSuccess: () => navigate({ to: "/" }),
    });

    return { ...form, email, password, setEmail, setPassword };
};

import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import {
    ADMIN_FORBIDDEN_CODE,
    ADMIN_FORBIDDEN_MESSAGE,
    type AdminLoginRole,
    canAccessAdmin,
    canSignInAs,
} from "@/lib/admin/admin-access";
import { AuthError } from "@/lib/api/auth";
import { validateLogin } from "@/lib/auth/auth-validation";
import { paths } from "@/lib/paths";

export const useAdminLoginForm = () => {
    const { login, logout } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<AdminLoginRole>("MODERATOR");
    const form = useAuthForm({
        validate: () => validateLogin(email.trim(), password),
        submit: async () => {
            const account = await login({ email: email.trim(), password });
            if (canAccessAdmin(account) && canSignInAs(account, role)) return;
            await logout().catch(() => {});
            throw new AuthError(ADMIN_FORBIDDEN_CODE, ADMIN_FORBIDDEN_MESSAGE);
        },
        onSuccess: () => navigate({ to: paths.admin }),
    });

    return { ...form, email, password, role, setEmail, setPassword, setRole };
};

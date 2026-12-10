import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "@/components/custom/auth/auth-page";

export const Route = createFileRoute("/login")({
    component: () => <AuthPage mode="login" />,
});

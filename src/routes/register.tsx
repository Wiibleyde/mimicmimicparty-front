import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "@/components/custom/auth/auth-page";
import { parseRegisterSearchPseudo, type RegisterSearch } from "@/lib/auth/register-search";

export const Route = createFileRoute("/register")({
    validateSearch: (search: Record<string, unknown>): RegisterSearch => ({
        pseudo: parseRegisterSearchPseudo(search.pseudo),
    }),
    component: RegisterRoute,
});

function RegisterRoute() {
    const { pseudo } = Route.useSearch();
    return <AuthPage mode="register" guestPseudo={pseudo} />;
}

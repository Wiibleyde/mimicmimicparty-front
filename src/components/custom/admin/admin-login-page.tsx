import { Navigate } from "@tanstack/react-router";
import AuthFormBanner from "@/components/custom/auth/auth-form-banner";
import EmailPasswordFields from "@/components/custom/auth/email-password-fields";
import { Button } from "@/components/ui/button";
import { useAdminLoginForm } from "@/hooks/admin/use-admin-login-form";
import { useAuth } from "@/hooks/auth/use-auth";
import { canAccessAdmin } from "@/lib/admin/admin-access";
import AdminLogo from "./admin-logo";

const AdminLoginPage = () => {
    const { account } = useAuth();
    const form = useAdminLoginForm();

    if (canAccessAdmin(account)) return <Navigate to="/admin" replace />;

    return (
        <main className="flex min-h-screen items-center justify-center bg-background p-5">
            <div className="flex w-full max-w-90 flex-col gap-5 rounded-base border-2 border-border bg-secondary-background p-7 shadow-shadow">
                <AdminLogo />
                <h1 className="font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px]">
                    Connexion
                </h1>
                <p className="text-sm text-muted-foreground">
                    Accès réservé aux administrateurs et modérateurs.
                </p>
                <form
                    onSubmit={form.handleSubmit}
                    noValidate
                    className="flex w-full flex-col gap-5"
                >
                    {form.errors.banner && <AuthFormBanner message={form.errors.banner} />}
                    <EmailPasswordFields {...form} />
                    <Button type="submit" size="lg" className="w-full" disabled={form.pending}>
                        Se connecter
                    </Button>
                </form>
                <p className="rounded-base border-2 border-border bg-chart-4 p-3 text-sm leading-[1.45]">
                    Le rôle détermine les écrans accessibles : un modérateur ne gère ni les sons ni
                    les packs.
                </p>
            </div>
        </main>
    );
};

export default AdminLoginPage;

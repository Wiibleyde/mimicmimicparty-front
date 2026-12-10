import { Navigate } from "@tanstack/react-router";
import AuthFormBanner from "@/components/custom/auth/auth-form-banner";
import EmailPasswordFields from "@/components/custom/auth/email-password-fields";
import { centeredCardClassName } from "@/components/custom/centered-page";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAdminLoginForm } from "@/hooks/admin/use-admin-login-form";
import { useAuth } from "@/hooks/auth/use-auth";
import { canAccessAdmin } from "@/lib/admin/admin-access";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";
import AdminLogo from "./admin-logo";
import AdminRolePicker from "./admin-role-picker";

const AdminLoginPage = () => {
    const { account, loading } = useAuth();
    const form = useAdminLoginForm();

    if (loading) return null;
    if (canAccessAdmin(account) && !form.pending) {
        return <Navigate to={paths.admin} replace />;
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-5 py-8">
            <div className={cn(centeredCardClassName(), "flex-none md:w-110 md:gap-4.5 md:p-8")}>
                <AdminLogo inline />
                <PageTitle>Connexion</PageTitle>
                <p className="text-sm text-muted-foreground">
                    Accès réservé aux administrateurs et modérateurs.
                </p>
                <form
                    onSubmit={form.handleSubmit}
                    noValidate
                    className="flex w-full flex-col gap-4.5"
                >
                    {form.errors.banner && <AuthFormBanner message={form.errors.banner} />}
                    <EmailPasswordFields {...form} />
                    <AdminRolePicker value={form.role} onChange={form.setRole} />
                    <Button type="submit" size="lg" className="w-full" disabled={form.pending}>
                        Se connecter
                    </Button>
                </form>
                <p className="rounded-base border-2 border-border bg-chart-2 p-2.5 text-sm leading-[1.45]">
                    Le rôle détermine les écrans accessibles : un modérateur ne gère ni les sons ni
                    les packs.
                </p>
            </div>
        </main>
    );
};

export default AdminLoginPage;

import { Navigate, Outlet } from "@tanstack/react-router";
import { useAuth } from "@/hooks/auth/use-auth";
import { canAccessAdmin } from "@/lib/admin/admin-access";
import { paths } from "@/lib/paths";
import AdminAccessDenied from "./admin-access-denied";
import AdminSidebar from "./admin-sidebar";

const AdminShell = () => {
    const { account, loading } = useAuth();

    if (loading) return null;
    if (!account) return <Navigate to={paths.adminLogin} replace />;
    if (!canAccessAdmin(account)) return <AdminAccessDenied />;

    return (
        <div className="flex min-h-screen flex-col bg-background md:h-screen md:flex-row md:overflow-hidden">
            <AdminSidebar account={account} />
            <main className="flex flex-1 flex-col gap-6 p-5 md:overflow-y-auto md:p-8">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminShell;

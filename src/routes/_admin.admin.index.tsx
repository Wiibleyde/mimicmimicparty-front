import { createFileRoute } from "@tanstack/react-router";
import AdminDashboardPage from "@/components/custom/admin/admin-dashboard-page";

export const Route = createFileRoute("/_admin/admin/")({
    component: AdminDashboardPage,
});

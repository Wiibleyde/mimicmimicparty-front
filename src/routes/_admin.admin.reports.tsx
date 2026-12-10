import { createFileRoute } from "@tanstack/react-router";
import AdminReportsPage from "@/components/custom/admin/reports/admin-reports-page";

export const Route = createFileRoute("/_admin/admin/reports")({
    component: AdminReportsPage,
});

import { createFileRoute } from "@tanstack/react-router";
import AdminSubmissionsPage from "@/components/custom/admin/submissions/admin-submissions-page";

export const Route = createFileRoute("/_admin/admin/submissions")({
    component: AdminSubmissionsPage,
});

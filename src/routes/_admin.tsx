import { createFileRoute } from "@tanstack/react-router";
import AdminShell from "@/components/custom/admin/admin-shell";

export const Route = createFileRoute("/_admin")({
    component: AdminShell,
});

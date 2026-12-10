import { createFileRoute } from "@tanstack/react-router";
import AdminSoundsPage from "@/components/custom/admin/sounds/admin-sounds-page";

export const Route = createFileRoute("/_admin/admin/sounds")({
    component: AdminSoundsPage,
});

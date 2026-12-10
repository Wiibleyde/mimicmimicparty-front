import { createFileRoute } from "@tanstack/react-router";
import AdminPacksPage from "@/components/custom/admin/packs/admin-packs-page";

export const Route = createFileRoute("/_admin/admin/packs")({
    component: AdminPacksPage,
});

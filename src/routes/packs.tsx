import { createFileRoute } from "@tanstack/react-router";
import PacksPage from "@/components/custom/packs/packs-page";

export const Route = createFileRoute("/packs")({
    component: PacksPage,
});

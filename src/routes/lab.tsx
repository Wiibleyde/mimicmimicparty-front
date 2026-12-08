import { createFileRoute } from "@tanstack/react-router";
import LabPage from "@/components/custom/lab/lab-page";

export const Route = createFileRoute("/lab")({
    component: LabPage,
});

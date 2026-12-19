import { createFileRoute } from "@tanstack/react-router";
import SubmissionsPage from "@/components/custom/submissions/submissions-page";

export const Route = createFileRoute("/submissions")({
    component: SubmissionsPage,
});

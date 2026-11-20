import { createFileRoute } from "@tanstack/react-router";
import PageLayout from "@/components/custom/page-layout";

export const Route = createFileRoute("/how-to-play")({
    component: HowToPlayPage,
});

function HowToPlayPage() {
    return <PageLayout>{null}</PageLayout>;
}

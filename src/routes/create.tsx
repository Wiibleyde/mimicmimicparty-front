import { createFileRoute } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";

export const Route = createFileRoute("/create")({
    component: CreateRoomPage,
});

function CreateRoomPage() {
    return <PageLayout>{null}</PageLayout>;
}

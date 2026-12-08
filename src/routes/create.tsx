import { createFileRoute } from "@tanstack/react-router";
import CreateRoomPage from "@/components/custom/room-entry/create-room-page";

export const Route = createFileRoute("/create")({
    component: CreateRoomPage,
});

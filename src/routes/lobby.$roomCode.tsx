import { createFileRoute } from "@tanstack/react-router";
import LobbyPage from "@/components/custom/lobby/lobby-page";

export const Route = createFileRoute("/lobby/$roomCode")({
    component: LobbyRoute,
});

function LobbyRoute() {
    const { roomCode } = Route.useParams();
    return <LobbyPage roomCode={roomCode} />;
}

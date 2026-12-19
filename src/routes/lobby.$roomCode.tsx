import { createFileRoute, redirect } from "@tanstack/react-router";
import LobbyPage from "@/components/custom/lobby/lobby-page";
import { getLobbySession } from "@/lib/lobby/session";

/** Sans session (lien copié depuis la barre d'adresse, retour après un départ), on passe par l'entrée en salle. */
export const Route = createFileRoute("/lobby/$roomCode")({
    beforeLoad: ({ params: { roomCode } }) => {
        if (!getLobbySession(roomCode)) {
            throw redirect({ to: "/join", search: { code: roomCode } });
        }
    },
    component: LobbyRoute,
});

function LobbyRoute() {
    const { roomCode } = Route.useParams();
    return <LobbyPage roomCode={roomCode} />;
}

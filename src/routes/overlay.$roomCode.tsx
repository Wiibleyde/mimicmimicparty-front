import { createFileRoute } from "@tanstack/react-router";
import OverlayPage from "@/components/custom/public-vote/overlay-page";

export const Route = createFileRoute("/overlay/$roomCode")({
    // Le routeur convertit un jeton tout en chiffres en nombre.
    validateSearch: (search: Record<string, unknown>) => ({ token: String(search.token ?? "") }),
    component: OverlayRoute,
});

function OverlayRoute() {
    const { roomCode } = Route.useParams();
    const { token } = Route.useSearch();
    return <OverlayPage roomCode={roomCode} token={token} />;
}

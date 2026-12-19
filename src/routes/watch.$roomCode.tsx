import { createFileRoute } from "@tanstack/react-router";
import WatchPage from "@/components/custom/public-vote/watch-page";

export const Route = createFileRoute("/watch/$roomCode")({
    component: WatchRoute,
});

function WatchRoute() {
    const { roomCode } = Route.useParams();
    return <WatchPage key={roomCode} roomCode={roomCode} />;
}

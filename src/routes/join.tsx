import { createFileRoute } from "@tanstack/react-router";
import JoinRoomPage from "@/components/custom/room-entry/join-room-page";
import { type JoinSearch, parseJoinSearchCode } from "@/lib/room-entry/join-search";

export const Route = createFileRoute("/join")({
    validateSearch: (search: Record<string, unknown>): JoinSearch => ({
        code: parseJoinSearchCode(search.code),
    }),
    component: JoinRoute,
});

function JoinRoute() {
    const { code } = Route.useSearch();
    return <JoinRoomPage code={code} />;
}

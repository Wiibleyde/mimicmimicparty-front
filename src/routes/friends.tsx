import { createFileRoute } from "@tanstack/react-router";
import FriendsPage from "@/components/custom/friends/friends-page";

export const Route = createFileRoute("/friends")({
    component: FriendsPage,
});

import { createFileRoute } from "@tanstack/react-router";
import WatchCodePage from "@/components/custom/public-vote/watch-code-page";

export const Route = createFileRoute("/watch/")({
    component: WatchCodePage,
});

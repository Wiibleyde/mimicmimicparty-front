import { createFileRoute } from "@tanstack/react-router";
import ProfilePage from "@/components/custom/profile/profile-page";

export const Route = createFileRoute("/profile")({
    component: ProfilePage,
});

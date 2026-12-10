import { createRootRoute, Outlet } from "@tanstack/react-router";
import AuthProvider from "@/components/custom/auth/auth-provider";
import EasterEgg from "@/components/custom/easter-egg";
import InvitationListener from "@/components/custom/invitations/invitation-listener";
import NotFoundPage from "@/components/custom/not-found-page";
import { Toaster } from "@/components/ui/toast";

export const Route = createRootRoute({
    component: () => (
        <AuthProvider>
            <Toaster>
                <Outlet />
                <EasterEgg />
                <InvitationListener />
            </Toaster>
        </AuthProvider>
    ),
    notFoundComponent: NotFoundPage,
});

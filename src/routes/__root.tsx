import { createRootRoute, Outlet } from "@tanstack/react-router";
import AuthProvider from "@/components/custom/auth/auth-provider";
import EasterEgg from "@/components/custom/easter-egg";
import NotFoundPage from "@/components/custom/not-found-page";
import { Toaster } from "@/components/ui/toast";

export const Route = createRootRoute({
    component: () => (
        <AuthProvider>
            <Toaster>
                <Outlet />
                <EasterEgg />
            </Toaster>
        </AuthProvider>
    ),
    notFoundComponent: NotFoundPage,
});

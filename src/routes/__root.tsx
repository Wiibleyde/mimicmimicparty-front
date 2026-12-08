import { createRootRoute, Outlet } from "@tanstack/react-router";
import EasterEgg from "@/components/custom/easter-egg";
import NotFoundPage from "@/components/custom/not-found-page";
import { Toaster } from "@/components/ui/toast";

export const Route = createRootRoute({
    component: () => (
        <Toaster>
            <Outlet />
            <EasterEgg />
        </Toaster>
    ),
    notFoundComponent: NotFoundPage,
});

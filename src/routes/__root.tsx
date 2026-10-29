import { createRootRoute, Outlet } from "@tanstack/react-router";
import NotFoundPage from "@/components/custom/not-found-page";
import { Toaster } from "@/components/ui/toast";

export const Route = createRootRoute({
    component: () => (
        <Toaster>
            <main>
                <Outlet />
            </main>
        </Toaster>
    ),
    notFoundComponent: NotFoundPage,
});

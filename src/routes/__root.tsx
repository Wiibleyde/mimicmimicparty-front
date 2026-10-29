import { createRootRoute, Outlet } from "@tanstack/react-router";
import NotFoundPage from "@/components/custom/not-found-page";

export const Route = createRootRoute({
    component: () => (
        <>
            <main>
                <Outlet />
            </main>
        </>
    ),
    notFoundComponent: NotFoundPage,
});

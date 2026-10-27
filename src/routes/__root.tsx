import { ErrorBoundary } from "@sentry/react";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import NotFoundPage from "@/components/custom/not-found-page";
import { ErrorScreen } from "@/components/custom/error-screen";

export const Route = createRootRoute({
    component: () => (
        <ErrorBoundary fallback={<ErrorScreen />}>
            <main>
                <Outlet />
            </main>
        </ErrorBoundary>
    ),
    notFoundComponent: NotFoundPage,
});

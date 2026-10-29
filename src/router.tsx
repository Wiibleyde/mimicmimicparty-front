import { createRouter } from "@tanstack/react-router";
import { ErrorScreen } from "./components/custom/error-screen";
import { errorReporter } from "./lib/sentry";
import { routeTree } from "./routeTree.gen";

export const routeErrorHandling = {
    defaultErrorComponent: ErrorScreen,
    defaultOnCatch: (error: unknown, errorInfo: { componentStack?: string | null }) =>
        errorReporter.capture(error, errorInfo.componentStack),
};

export const router = createRouter({
    routeTree,
    ...routeErrorHandling,
});

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

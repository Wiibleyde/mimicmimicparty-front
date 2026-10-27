import * as Sentry from "@sentry/react";
import type { AnyRouter } from "@tanstack/react-router";

export function initSentry(router: AnyRouter) {
    const dsn = import.meta.env.VITE_SENTRY_DSN;
    if (!dsn) return;
    Sentry.init({
        dsn,
        environment: import.meta.env.MODE,
        release: import.meta.env.VITE_SENTRY_RELEASE,
        integrations: [Sentry.tanstackRouterBrowserTracingIntegration(router)],
        tracesSampleRate: 0.1,
    });
}

export const errorReporter = {
    capture(error: unknown, tags?: Record<string, string>) {
        Sentry.captureException(error, { tags });
    },
    warn(message: string, tags?: Record<string, string>) {
        Sentry.captureMessage(message, { level: "warning", tags });
    },
};

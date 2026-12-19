import type { Breadcrumb, Event } from "@sentry/react";
import * as Sentry from "@sentry/react";
import type { AnyRouter } from "@tanstack/react-router";

const TRACES_SAMPLE_RATE = 0.1;
const URL_FIELDS = ["url", "url.full", "http.url", "from", "to"];
const QUERY_FIELDS = ["url.query"];

export const stripQuery = (url: string) => url.split("?")[0];

function stripQueryFields(data: Record<string, unknown> | undefined) {
    if (!data) return;
    for (const field of QUERY_FIELDS) delete data[field];
    for (const field of URL_FIELDS) {
        const value = data[field];
        if (typeof value === "string") data[field] = stripQuery(value);
    }
}

export function scrubEvent<T extends Event>(event: T): T {
    if (event.request) {
        if (event.request.url) event.request.url = stripQuery(event.request.url);
        delete event.request.query_string;
        const referer = event.request.headers?.Referer;
        if (referer && event.request.headers) event.request.headers.Referer = stripQuery(referer);
    }
    stripQueryFields(event.contexts?.trace?.data);
    for (const span of event.spans ?? []) stripQueryFields(span.data);
    for (const breadcrumb of event.breadcrumbs ?? []) stripQueryFields(breadcrumb.data);
    return event;
}

export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
    stripQueryFields(breadcrumb.data);
    return breadcrumb;
}

export function initSentry(router: AnyRouter) {
    const dsn = import.meta.env.VITE_SENTRY_DSN;
    if (!dsn) return;
    Sentry.init({
        dsn,
        environment: import.meta.env.MODE,
        release: import.meta.env.VITE_SENTRY_RELEASE,
        integrations: [Sentry.tanstackRouterBrowserTracingIntegration(router)],
        tracesSampleRate: TRACES_SAMPLE_RATE,
        dataCollection: { urlQueryParams: false, userInfo: false },
        beforeSend: scrubEvent,
        beforeSendTransaction: scrubEvent,
        beforeBreadcrumb: scrubBreadcrumb,
    });
}

export const errorReporter = {
    capture(error: unknown, componentStack?: string | null) {
        Sentry.captureException(error, {
            contexts: componentStack ? { react: { componentStack } } : undefined,
        });
    },
    warn(message: string, tags?: Record<string, string>) {
        Sentry.captureMessage(message, { level: "warning", tags });
    },
};

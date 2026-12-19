import type { Event } from "@sentry/react";
import { describe, expect, it } from "vitest";
import { scrubBreadcrumb, scrubEvent, stripQuery } from "./sentry";

describe("stripQuery", () => {
    it("removes the query string", () => {
        expect(stripQuery("https://mimic.test/join?code=12345")).toBe("https://mimic.test/join");
        expect(stripQuery("/lobby/12345")).toBe("/lobby/12345");
    });
});

describe("scrubEvent", () => {
    it("removes the query string from the request, spans and breadcrumbs", () => {
        const event: Event = {
            request: {
                url: "https://mimic.test/lobby/12345?token=secret",
                query_string: "token=secret",
                headers: { Referer: "https://mimic.test/join?code=12345" },
            },
            contexts: {
                trace: { trace_id: "t", span_id: "s", data: { url: "/lobby/12345?token=secret" } },
            },
            spans: [
                {
                    span_id: "s",
                    trace_id: "t",
                    start_timestamp: 0,
                    status: "ok",
                    data: { "http.url": "/x?token=secret" },
                },
            ],
            breadcrumbs: [
                {
                    category: "navigation",
                    data: { from: "/join?code=1", to: "/lobby/1?token=secret" },
                },
            ],
        };

        const scrubbed = scrubEvent(event);

        expect(JSON.stringify(scrubbed)).not.toContain("secret");
        expect(scrubbed.request?.url).toBe("https://mimic.test/lobby/12345");
        expect(scrubbed.request?.query_string).toBeUndefined();
        expect(scrubbed.request?.headers?.Referer).toBe("https://mimic.test/join");
        expect(scrubbed.breadcrumbs?.[0].data).toEqual({ from: "/join", to: "/lobby/1" });
    });
});

describe("scrubEvent on spans", () => {
    it("drops the query string the SDK puts in url.full and url.query", () => {
        const event: Event = {
            spans: [
                {
                    span_id: "s",
                    trace_id: "t",
                    start_timestamp: 0,
                    status: "ok",
                    data: {
                        "url.full": "https://mimic.test/join?code=12345",
                        "url.query": "code=12345",
                    },
                },
            ],
        };

        const scrubbed = scrubEvent(event);

        expect(scrubbed.spans?.[0].data).toEqual({ "url.full": "https://mimic.test/join" });
    });
});

describe("scrubBreadcrumb", () => {
    it("removes the query string from navigation and fetch breadcrumbs", () => {
        expect(scrubBreadcrumb({ data: { from: "/a?x=1", to: "/b?token=secret" } }).data).toEqual({
            from: "/a",
            to: "/b",
        });
        expect(
            scrubBreadcrumb({ data: { url: "/rooms?token=secret", status_code: 200 } }).data,
        ).toEqual({
            url: "/rooms",
            status_code: 200,
        });
    });
});

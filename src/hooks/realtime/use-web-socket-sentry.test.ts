import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { errorReporter } from "@/lib/sentry";
import { latestSocket, useFakeWebSocket } from "@/test/fake-web-socket";
import { useWebSocket } from "./use-web-socket";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { capture: vi.fn(), warn: vi.fn() },
}));

describe("useWebSocket Sentry warnings", () => {
    useFakeWebSocket();

    it("warns once about an invalid server message", () => {
        renderHook(() => useWebSocket("ws://test/ws"));
        act(() => latestSocket().open());

        act(() => latestSocket().receive({ type: "welcome", payload: { clientId: "a" } }));
        act(() => latestSocket().receive({ type: "nope" }));

        expect(errorReporter.warn).toHaveBeenCalledOnce();
        expect(errorReporter.warn).toHaveBeenCalledWith("Invalid WebSocket message from server");
    });

    it("reports an unreachable server once, after 5 failed reconnections", () => {
        renderHook(() =>
            useWebSocket("ws://test/ws", {
                reconnectBaseDelayMs: 100,
                reconnectMaxDelayMs: 100,
            }),
        );

        for (let i = 0; i < 4; i++) {
            act(() => latestSocket().close());
            act(() => {
                vi.advanceTimersByTime(100);
            });
        }
        expect(errorReporter.warn).not.toHaveBeenCalled();

        for (let i = 0; i < 2; i++) {
            act(() => latestSocket().close());
            act(() => {
                vi.advanceTimersByTime(100);
            });
        }
        expect(errorReporter.warn).toHaveBeenCalledOnce();
        expect(errorReporter.warn).toHaveBeenCalledWith("WebSocket server unreachable", {
            attempts: "5",
        });
    });
});

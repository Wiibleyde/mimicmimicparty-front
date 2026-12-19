import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FakeWebSocket, latestSocket, useFakeWebSocket } from "@/test/fake-web-socket";
import { useWebSocket } from "./use-web-socket";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { capture: vi.fn(), warn: vi.fn() },
}));

const handshake = {
    type: "rejoin",
    payload: { code: "12345", sessionToken: "s" },
} as const;

const sentTypes = () => latestSocket().sent.map((raw) => JSON.parse(raw).type);

describe("useWebSocket connection", () => {
    useFakeWebSocket();

    it("starts connecting and becomes open once the socket opens", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        expect(result.current.status).toBe("connecting");
        expect(latestSocket().url).toBe("ws://test/ws");

        act(() => latestSocket().open());
        expect(result.current.status).toBe("open");
    });

    it("sends a message only while the connection is open", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        const message = { type: "ready", payload: { roundId: "r1" } } as const;

        expect(result.current.send(message)).toBe(false);

        act(() => latestSocket().open());
        expect(result.current.send(message)).toBe(true);
        expect(latestSocket().sent).toContain(JSON.stringify(message));
    });

    it("forwards parsed server messages and ignores invalid ones", () => {
        const onMessage = vi.fn();
        renderHook(() => useWebSocket("ws://test/ws", { onMessage }));
        act(() => latestSocket().open());

        act(() => latestSocket().receive({ type: "welcome", payload: { clientId: "a" } }));
        act(() => latestSocket().receive({ type: "nope" }));

        expect(onMessage).toHaveBeenCalledTimes(1);
        expect(onMessage).toHaveBeenCalledWith({
            type: "welcome",
            payload: { clientId: "a" },
        });
    });

    it("closes the socket and stops reconnecting on unmount", () => {
        const { unmount } = renderHook(() => useWebSocket("ws://test/ws"));
        act(() => latestSocket().open());

        unmount();
        act(() => {
            vi.advanceTimersByTime(60_000);
        });

        expect(latestSocket().readyState).toBe(FakeWebSocket.CLOSED);
        expect(FakeWebSocket.instances).toHaveLength(1);
    });

    it("reconnects on the reconnect url and sends the handshake first", () => {
        renderHook(() =>
            useWebSocket("ws://test/ws?token=t", {
                reconnectBaseDelayMs: 100,
                reconnectMaxDelayMs: 100,
                reconnect: { url: "ws://test/ws?rejoin", handshake },
            }),
        );
        act(() => latestSocket().open());
        expect(latestSocket().url).toBe("ws://test/ws?token=t");
        expect(sentTypes()).toEqual(["ping"]);

        act(() => latestSocket().close());
        act(() => {
            vi.advanceTimersByTime(100);
        });
        act(() => latestSocket().open());

        expect(latestSocket().url).toBe("ws://test/ws?rejoin");
        expect(sentTypes()).toEqual(["rejoin", "ping"]);
    });

    it("does not reconnect when the server replaced the connection", () => {
        const { result } = renderHook(() =>
            useWebSocket("ws://test/ws", { reconnectBaseDelayMs: 100, reconnectMaxDelayMs: 100 }),
        );
        act(() => latestSocket().open());

        act(() => latestSocket().close(1000));
        act(() => {
            vi.advanceTimersByTime(60_000);
        });

        expect(result.current.status).toBe("replaced");
        expect(FakeWebSocket.instances).toHaveLength(1);
    });

    it("opens the reconnect url right away when the initial token is already consumed", () => {
        renderHook(() =>
            useWebSocket("ws://test/ws?token=t", {
                startWithReconnect: true,
                reconnect: { url: "ws://test/ws?rejoin", handshake },
            }),
        );
        act(() => latestSocket().open());

        expect(latestSocket().url).toBe("ws://test/ws?rejoin");
        expect(sentTypes()).toEqual(["rejoin", "ping"]);
    });
});

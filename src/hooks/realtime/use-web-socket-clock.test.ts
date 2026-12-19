import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { answerLastPing, latestSocket, useFakeWebSocket } from "@/test/fake-web-socket";
import { useWebSocket } from "./use-web-socket";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { capture: vi.fn(), warn: vi.fn() },
}));

describe("useWebSocket clock synchronisation", () => {
    useFakeWebSocket();
    afterEach(() => sessionStorage.clear());

    it("measures latency as the ping round-trip time", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        act(() => latestSocket().open());

        const ping = JSON.parse(latestSocket().sent[0]);
        act(() => {
            vi.advanceTimersByTime(40);
            latestSocket().receive({
                type: "pong",
                payload: { ts: ping.payload.ts, serverTs: ping.payload.ts },
            });
        });

        expect(result.current.latencyMs).toBe(40);
    });

    it("sends a burst of 10 spaced pings, then only the heartbeat", () => {
        renderHook(() => useWebSocket("ws://test/ws", { clockSyncIntervalMs: 300 }));
        const socket = latestSocket();
        act(() => socket.open());

        for (let i = 0; i < 10; i++) {
            expect(socket.sent).toHaveLength(i + 1);
            act(() => answerLastPing(socket, 20, 0));
            act(() => {
                vi.advanceTimersByTime(299);
            });
            expect(socket.sent).toHaveLength(i + 1);
            act(() => {
                vi.advanceTimersByTime(1);
            });
        }
        expect(socket.sent).toHaveLength(10);

        act(() => {
            vi.advanceTimersByTime(10_000 - 10 * 320 - 1);
        });
        expect(socket.sent).toHaveLength(10);
        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(socket.sent).toHaveLength(11);
    });

    it("keeps the clock offset of the ping with the smallest round-trip time", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        const socket = latestSocket();
        expect(result.current.clockOffsetMs).toBeNull();
        expect(result.current.serverNow()).toBe(Date.now());

        act(() => socket.open());
        act(() => answerLastPing(socket, 100, 500));
        expect(result.current.clockOffsetMs).toBe(-500);

        act(() => {
            vi.advanceTimersByTime(300);
        });
        act(() => answerLastPing(socket, 20, 300));
        act(() => {
            vi.advanceTimersByTime(300);
        });
        act(() => answerLastPing(socket, 80, 700));

        expect(result.current.clockOffsetMs).toBe(-300);
        expect(result.current.serverNow()).toBe(Date.now() - 300);
    });

    it("ignores a pong without server time", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        const socket = latestSocket();
        act(() => socket.open());

        const ping = JSON.parse(socket.sent[0]);
        act(() => {
            vi.advanceTimersByTime(20);
            socket.receive({ type: "pong", payload: { ts: ping.payload.ts } });
        });

        expect(result.current.clockOffsetMs).toBeNull();
        expect(result.current.serverNow()).toBe(Date.now());
    });

    it("measures the round-trip time with a monotonic clock", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        const socket = latestSocket();
        act(() => socket.open());

        const ping = JSON.parse(socket.sent[0]);
        act(() => {
            vi.advanceTimersByTime(20);
            vi.setSystemTime(Date.now() - 1_000);
            socket.receive({
                type: "pong",
                payload: { ts: ping.payload.ts, serverTs: Date.now() - 10 },
            });
        });

        expect(result.current.latencyMs).toBe(20);
        expect(result.current.clockOffsetMs).toBe(0);
    });

    it("keeps the clock estimate across reconnections", () => {
        const { result } = renderHook(() =>
            useWebSocket("ws://test/ws", {
                reconnectBaseDelayMs: 100,
                reconnectMaxDelayMs: 100,
            }),
        );
        act(() => latestSocket().open());
        act(() => answerLastPing(latestSocket(), 10, 100));

        act(() => latestSocket().close());
        act(() => {
            vi.advanceTimersByTime(100);
        });
        const socket = latestSocket();
        act(() => socket.open());
        act(() => answerLastPing(socket, 50, 400));

        expect(result.current.clockOffsetMs).toBe(-100);
    });

    it("starts from the last measured offset after a page reload", () => {
        const first = renderHook(() => useWebSocket("ws://test/ws"));
        act(() => latestSocket().open());
        act(() => answerLastPing(latestSocket(), 20, 20_000));
        first.unmount();

        const { result } = renderHook(() => useWebSocket("ws://test/ws"));

        expect(result.current.serverNow()).toBe(Date.now() - 20_000);
    });
});

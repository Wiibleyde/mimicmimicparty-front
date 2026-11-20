import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FakeWebSocket, latestSocket, useFakeWebSocket } from "@/test/fake-web-socket";
import { useWebSocket } from "./use-web-socket";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { capture: vi.fn(), warn: vi.fn() },
}));

const fastReconnect = { reconnectBaseDelayMs: 100, reconnectMaxDelayMs: 100 };

describe("useWebSocket heartbeat and reconnection", () => {
    useFakeWebSocket();

    it("reconnects with a new socket after the connection closes", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws", fastReconnect));
        act(() => latestSocket().open());

        act(() => latestSocket().close());
        expect(result.current.status).toBe("reconnecting");
        expect(FakeWebSocket.instances).toHaveLength(1);

        act(() => {
            vi.advanceTimersByTime(100);
        });
        expect(FakeWebSocket.instances).toHaveLength(2);
    });

    it("counts down retryInMs while reconnecting, then clears it once open", () => {
        vi.spyOn(Math, "random").mockReturnValue(0.5);
        const { result } = renderHook(() => useWebSocket("ws://test/ws", fastReconnect));
        act(() => latestSocket().open());
        expect(result.current.retryInMs).toBeNull();

        act(() => latestSocket().close());
        expect(result.current.retryInMs).not.toBeNull();
        expect(result.current.retryInMs as number).toBeLessThanOrEqual(100);

        act(() => {
            vi.advanceTimersByTime(50);
        });
        const midCountdown = result.current.retryInMs as number;
        expect(midCountdown).toBeLessThan(100);

        act(() => {
            vi.advanceTimersByTime(50);
        });
        act(() => latestSocket().open());
        expect(result.current.retryInMs).toBeNull();
    });

    it("retryNow connects immediately without waiting for the scheduled delay", () => {
        const { result } = renderHook(() =>
            useWebSocket("ws://test/ws", {
                reconnectBaseDelayMs: 30_000,
                reconnectMaxDelayMs: 30_000,
            }),
        );
        act(() => latestSocket().open());

        act(() => latestSocket().close());
        expect(result.current.status).toBe("reconnecting");
        expect(FakeWebSocket.instances).toHaveLength(1);

        act(() => result.current.retryNow());
        expect(FakeWebSocket.instances).toHaveLength(2);
    });

    it("drops a connection that does not answer the heartbeat", () => {
        const { result } = renderHook(() =>
            useWebSocket("ws://test/ws", { heartbeatTimeoutMs: 1_000 }),
        );
        act(() => latestSocket().open());

        act(() => {
            vi.advanceTimersByTime(1_000);
        });
        expect(result.current.status).toBe("reconnecting");
    });
});

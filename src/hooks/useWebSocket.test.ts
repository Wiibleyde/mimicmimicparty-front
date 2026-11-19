import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { errorReporter } from "../lib/sentry";
import { useWebSocket } from "./useWebSocket";

vi.mock("../lib/sentry", () => ({
    errorReporter: { capture: vi.fn(), warn: vi.fn() },
}));

class FakeWebSocket {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSED = 3;
    static instances: FakeWebSocket[] = [];

    readonly url: string;
    readyState = FakeWebSocket.CONNECTING;
    sent: string[] = [];
    onopen: (() => void) | null = null;
    onmessage: ((event: { data: unknown }) => void) | null = null;
    onclose: ((event?: { code: number }) => void) | null = null;

    constructor(url: string) {
        this.url = url;
        FakeWebSocket.instances.push(this);
    }

    send(data: string) {
        this.sent.push(data);
    }

    close(code = 1006) {
        this.readyState = FakeWebSocket.CLOSED;
        this.onclose?.({ code });
    }

    open() {
        this.readyState = FakeWebSocket.OPEN;
        this.onopen?.();
    }

    receive(message: unknown) {
        this.onmessage?.({ data: JSON.stringify(message) });
    }
}

const latestSocket = () => {
    vi.advanceTimersByTime(0);
    const socket = FakeWebSocket.instances.at(-1);
    if (!socket) throw new Error("no socket created");
    return socket;
};

describe("useWebSocket", () => {
    beforeEach(() => {
        FakeWebSocket.instances = [];
        vi.useFakeTimers();
        vi.stubGlobal("WebSocket", FakeWebSocket);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.clearAllMocks();
        vi.restoreAllMocks();
    });

    it("starts connecting and becomes open once the socket opens", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        expect(result.current.status).toBe("connecting");
        expect(latestSocket().url).toBe("ws://test/ws");

        act(() => latestSocket().open());
        expect(result.current.status).toBe("open");
    });

    it("sends a message only while the connection is open", () => {
        const { result } = renderHook(() => useWebSocket("ws://test/ws"));
        const message = { type: "echo", payload: { text: "hi" } } as const;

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

    const answerLastPing = (socket: FakeWebSocket, rttMs: number, clientAheadMs: number) => {
        const ping = JSON.parse(socket.sent.at(-1) ?? "");
        act(() => {
            vi.advanceTimersByTime(rttMs);
            socket.receive({
                type: "pong",
                payload: { ts: ping.payload.ts, serverTs: Date.now() - rttMs / 2 - clientAheadMs },
            });
        });
    };

    it("sends a burst of 10 spaced pings, then only the heartbeat", () => {
        renderHook(() => useWebSocket("ws://test/ws", { clockSyncIntervalMs: 300 }));
        const socket = latestSocket();
        act(() => socket.open());

        for (let i = 0; i < 10; i++) {
            expect(socket.sent).toHaveLength(i + 1);
            answerLastPing(socket, 20, 0);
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
        answerLastPing(socket, 100, 500);
        expect(result.current.clockOffsetMs).toBe(-500);

        act(() => {
            vi.advanceTimersByTime(300);
        });
        answerLastPing(socket, 20, 300);
        act(() => {
            vi.advanceTimersByTime(300);
        });
        answerLastPing(socket, 80, 700);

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
        answerLastPing(latestSocket(), 10, 100);

        act(() => latestSocket().close());
        act(() => {
            vi.advanceTimersByTime(100);
        });
        const socket = latestSocket();
        act(() => socket.open());
        answerLastPing(socket, 50, 400);

        expect(result.current.clockOffsetMs).toBe(-100);
    });

    it("reconnects with a new socket after the connection closes", () => {
        const { result } = renderHook(() =>
            useWebSocket("ws://test/ws", {
                reconnectBaseDelayMs: 100,
                reconnectMaxDelayMs: 100,
            }),
        );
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
        const { result } = renderHook(() =>
            useWebSocket("ws://test/ws", {
                reconnectBaseDelayMs: 100,
                reconnectMaxDelayMs: 100,
            }),
        );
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
        const handshake = {
            type: "rejoin",
            payload: { code: "12345", sessionToken: "s" },
        } as const;
        renderHook(() =>
            useWebSocket("ws://test/ws?token=t", {
                reconnectBaseDelayMs: 100,
                reconnectMaxDelayMs: 100,
                reconnect: { url: "ws://test/ws?rejoin", handshake },
            }),
        );
        act(() => latestSocket().open());
        expect(latestSocket().url).toBe("ws://test/ws?token=t");
        expect(latestSocket().sent.map((raw) => JSON.parse(raw).type)).toEqual(["ping"]);

        act(() => latestSocket().close());
        act(() => {
            vi.advanceTimersByTime(100);
        });
        act(() => latestSocket().open());

        expect(latestSocket().url).toBe("ws://test/ws?rejoin");
        expect(latestSocket().sent.map((raw) => JSON.parse(raw).type)).toEqual(["rejoin", "ping"]);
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
        const handshake = {
            type: "rejoin",
            payload: { code: "12345", sessionToken: "s" },
        } as const;
        renderHook(() =>
            useWebSocket("ws://test/ws?token=t", {
                startWithReconnect: true,
                reconnect: { url: "ws://test/ws?rejoin", handshake },
            }),
        );
        act(() => latestSocket().open());

        expect(latestSocket().url).toBe("ws://test/ws?rejoin");
        expect(latestSocket().sent.map((raw) => JSON.parse(raw).type)).toEqual(["rejoin", "ping"]);
    });
});

import { afterEach, beforeEach, vi } from "vitest";

const DEFAULT_CLOSE_CODE = 1006;

export class FakeWebSocket {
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

    close(code = DEFAULT_CLOSE_CODE) {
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

/** Installe le `WebSocket` factice et les timers simulés pour chaque test du fichier appelant. */
export function useFakeWebSocket() {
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
}

/** Laisse passer le démarrage différé de la connexion, puis retourne la dernière socket créée. */
export function latestSocket() {
    vi.advanceTimersByTime(0);
    const socket = FakeWebSocket.instances.at(-1);
    if (!socket) throw new Error("no socket created");
    return socket;
}

/** Répond au dernier ping de `socket` après `rttMs`, avec un client en avance de `clientAheadMs`. */
export function answerLastPing(socket: FakeWebSocket, rttMs: number, clientAheadMs: number) {
    const ping = JSON.parse(socket.sent.at(-1) ?? "");
    vi.advanceTimersByTime(rttMs);
    socket.receive({
        type: "pong",
        payload: { ts: ping.payload.ts, serverTs: Date.now() - rttMs / 2 - clientAheadMs },
    });
}

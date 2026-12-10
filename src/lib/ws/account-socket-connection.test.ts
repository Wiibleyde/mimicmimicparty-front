import { describe, expect, it, vi } from "vitest";
import { openAccountSocketConnection } from "@/lib/ws/account-socket-connection";
import { FakeWebSocket, latestSocket, useFakeWebSocket } from "@/test/fake-web-socket";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { capture: vi.fn(), warn: vi.fn() },
}));

describe("openAccountSocketConnection", () => {
    useFakeWebSocket();

    it("forwards known messages and drops invalid ones", () => {
        const onMessage = vi.fn();
        openAccountSocketConnection("ws://test/ws/account", onMessage);
        const socket = latestSocket();
        socket.open();

        socket.receive({ type: "friends_changed" });
        socket.receive({ type: "unknown" });

        expect(onMessage).toHaveBeenCalledTimes(1);
        expect(onMessage).toHaveBeenCalledWith({ type: "friends_changed" });
    });

    it("reconnects after the socket closes", () => {
        openAccountSocketConnection("ws://test/ws/account", vi.fn());
        latestSocket().close();
        expect(FakeWebSocket.instances).toHaveLength(1);

        vi.advanceTimersByTime(1000);
        expect(FakeWebSocket.instances).toHaveLength(2);
    });

    it("stops reconnecting once disposed", () => {
        const connection = openAccountSocketConnection("ws://test/ws/account", vi.fn());
        latestSocket().close();
        connection.dispose();

        vi.advanceTimersByTime(60_000);
        expect(FakeWebSocket.instances).toHaveLength(1);
    });
});

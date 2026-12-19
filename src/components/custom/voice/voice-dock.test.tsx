import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import { Room } from "@/test/fake-livekit";
import { createFakeStream, deferred, installMicrophoneEnvironment } from "@/test/fake-microphone";
import VoiceDock from "./voice-dock";

vi.mock("livekit-client", () => import("@/test/fake-livekit"));

const { getUserMedia } = installMicrophoneEnvironment();

type DockProps = { open?: boolean; available?: boolean };

const Dock = ({ open = true, available = true }: DockProps) => {
    const voice = useVoiceChat({
        roomCode: "12345",
        sessionToken: "session-1",
        available,
        open,
    });
    return <VoiceDock voice={voice} open={open} />;
};

const fetchMock = vi.fn();
const answer = (status: number, body: unknown) =>
    fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status }));

const join = async () => {
    await userEvent.click(screen.getByRole("button", { name: "Rejoindre le vocal" }));
    await screen.findByRole("button", { name: "Micro coupé" });
};

beforeEach(() => {
    Room.connectError = null;
    Room.pendingConnect = null;
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    answer(200, { url: "ws://voice", token: "voice-token" });
});

describe("VoiceDock", () => {
    it("joins in one click with the microphone off", async () => {
        render(<Dock />);
        await join();

        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toContain("/voice/token");
        expect(init.headers).toMatchObject({ Authorization: "Bearer session-1" });
        expect(init.body).toBe(JSON.stringify({ code: "12345" }));
        expect(Room.last.connect).toHaveBeenCalledWith("ws://voice", "voice-token");
        expect(getUserMedia).not.toHaveBeenCalled();
    });

    it("asks for the microphone when the player opens it, then publishes", async () => {
        getUserMedia.mockResolvedValue(createFakeStream().stream);
        render(<Dock />);
        await join();
        act(() => Room.last.allow(true));

        await userEvent.click(screen.getByRole("button", { name: "Micro coupé" }));

        await waitFor(() => expect(Room.last.localParticipant.publishTrack).toHaveBeenCalledOnce());
        expect(screen.getByRole("button", { name: "Micro ouvert" })).toBeInTheDocument();
    });

    it("explains a refused microphone and stays connected", async () => {
        getUserMedia.mockRejectedValue(new DOMException("no", "NotAllowedError"));
        render(<Dock />);
        await join();

        await userEvent.click(screen.getByRole("button", { name: "Micro coupé" }));

        expect(await screen.findByRole("alert")).not.toBeEmptyDOMElement();
        expect(screen.getByRole("button", { name: "Micro coupé" })).toBeInTheDocument();
    });

    it("shows the refusal of the server", async () => {
        answer(403, { error: { code: "ACCOUNT_MUTED", message: "Compte rendu muet" } });
        render(<Dock />);
        await userEvent.click(screen.getByRole("button", { name: "Rejoindre le vocal" }));

        expect(await screen.findByRole("alert")).not.toBeEmptyDOMElement();
        expect(screen.getByRole("button", { name: "Rejoindre le vocal" })).toBeEnabled();
    });

    it("explains that LiveKit does not answer and lets the player retry", async () => {
        Room.connectError = new Error("timeout");
        render(<Dock />);
        await userEvent.click(screen.getByRole("button", { name: "Rejoindre le vocal" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Le chat vocal ne répond pas");
        expect(screen.getByRole("button", { name: "Rejoindre le vocal" })).toBeEnabled();
    });

    it("explains a lost connection and lets the player join again", async () => {
        render(<Dock />);
        await join();
        act(() => Room.last.emit("disconnected"));

        expect(screen.getByRole("alert")).toHaveTextContent("Chat vocal interrompu");
        await join();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("tells that voice is paused during a round", async () => {
        const { rerender } = render(<Dock />);
        await join();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();

        rerender(<Dock open={false} />);

        expect(screen.getByRole("status")).toHaveTextContent("Vocal en pause");
    });

    it("offers a button when the browser blocks the sound", async () => {
        render(<Dock />);
        await join();
        Room.last.canPlaybackAudio = false;
        act(() => Room.last.emit("audioPlaybackChanged"));

        await userEvent.click(screen.getByRole("button", { name: "Activer le son" }));

        expect(Room.last.startAudio).toHaveBeenCalled();
    });

    it("disconnects when the player leaves the voice chat, the room, or when it is turned off", async () => {
        const { rerender, unmount } = render(<Dock />);
        await join();
        await userEvent.click(screen.getByRole("button", { name: "Quitter le chat vocal" }));
        expect(Room.last.disconnect).toHaveBeenCalled();

        await join();
        rerender(<Dock available={false} />);
        expect(Room.last.disconnect).toHaveBeenCalled();

        rerender(<Dock />);
        await join();
        unmount();
        expect(Room.last.disconnect).toHaveBeenCalled();
    });

    it("drops a connection that ends after the player left the room", async () => {
        const connection = deferred<void>();
        Room.pendingConnect = connection.promise;
        const { unmount } = render(<Dock />);
        await userEvent.click(screen.getByRole("button", { name: "Rejoindre le vocal" }));
        await waitFor(() => expect(Room.last.connect).toHaveBeenCalled());
        unmount();
        expect(Room.last.disconnect).not.toHaveBeenCalled();
        connection.resolve();

        await waitFor(() => expect(Room.last.disconnect).toHaveBeenCalled());
    });
});

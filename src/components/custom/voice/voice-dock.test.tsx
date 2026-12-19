import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useVoiceCamera } from "@/hooks/voice/use-voice-camera";
import { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import type { Account } from "@/lib/api/auth";
import type { RoomPlayer } from "@/lib/ws/protocol";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import { Room } from "@/test/fake-livekit";
import { createFakeStream, deferred, installMicrophoneEnvironment } from "@/test/fake-microphone";
import VoiceDock from "./voice-dock";

vi.mock("livekit-client", () => import("@/test/fake-livekit"));

const { getUserMedia } = installMicrophoneEnvironment();

const player = (id: string, nickname: string, voiceMuted = false): RoomPlayer => ({
    id,
    nickname,
    color: "chart-1",
    userId: null,
    avatarUrl: null,
    lobbyReady: true,
    connected: true,
    voiceMuted,
    cameraOn: false,
});

type DockProps = {
    open?: boolean;
    available?: boolean;
    isHost?: boolean;
    account?: Account | null;
    players?: RoomPlayer[];
};

const Dock = ({
    open = true,
    available = true,
    isHost = false,
    account = null,
    players = [player("p1", "Alice"), player("p2", "Bob")],
}: DockProps) => {
    const voice = useVoiceChat({
        roomCode: "12345",
        sessionToken: "session-1",
        available,
        open,
    });
    const camera = useVoiceCamera({
        roomCode: "12345",
        connection: voice.connection,
        cameraPlayerId: null,
        self: players[0],
        send: () => true,
    });
    return (
        <FakeAuth account={account}>
            <VoiceDock
                voice={voice}
                camera={camera}
                open={open}
                roomCode="12345"
                sessionToken="session-1"
                selfId="p1"
                isHost={isHost}
                players={players}
            />
        </FakeAuth>
    );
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
        expect(Room.last.connect).toHaveBeenCalledWith("ws://voice", "voice-token", {
            autoSubscribe: false,
        });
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

    it("shows the microphone paused while the phase is closed, then open again", async () => {
        getUserMedia.mockResolvedValue(createFakeStream().stream);
        const { rerender } = render(<Dock />);
        await join();
        await userEvent.click(screen.getByRole("button", { name: "Micro coupé" }));

        rerender(<Dock open={false} />);
        expect(screen.getByRole("button", { name: "Micro en pause" })).toBeEnabled();

        rerender(<Dock />);
        expect(screen.getByRole("button", { name: "Micro ouvert" })).toBeInTheDocument();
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

describe("players of the voice chat", () => {
    const openPlayers = () =>
        userEvent.click(screen.getByRole("button", { name: "Joueurs du chat vocal" }));

    it("mutes one player for me only, then changes their volume", async () => {
        render(<Dock />);
        await join();
        const bob = Room.last.addSpeaker("p2");
        await openPlayers();
        expect(bob.element.muted).toBe(false);

        await userEvent.click(screen.getByRole("button", { name: "Ne plus entendre Bob" }));
        expect(bob.element.muted).toBe(true);

        fireEvent.change(screen.getByRole("slider", { name: "Volume de Bob" }), {
            target: { value: "0.4" },
        });
        expect(bob.element.muted).toBe(false);
        expect(bob.setVolume).toHaveBeenLastCalledWith(0.4);
        expect(fetchMock).toHaveBeenCalledOnce();
    });

    it("shows who is speaking", async () => {
        render(<Dock />);
        await join();
        act(() => Room.last.emit("activeSpeakersChanged", [{ identity: "p2" }]));

        expect(screen.getByRole("img", { name: "Bob parle" })).toBeInTheDocument();
    });

    it("lets the host cut a player for the whole room", async () => {
        render(<Dock isHost />);
        await join();
        await openPlayers();
        fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));

        await userEvent.click(screen.getByRole("button", { name: "Couper pour tous Bob" }));

        const [url, init] = fetchMock.mock.lastCall as [string, RequestInit];
        expect(url).toContain("/voice/players/p2/mute");
        expect(init.method).toBe("PUT");
        expect(init.body).toBe(JSON.stringify({ code: "12345", muted: true }));
    });

    it("offers it to a moderator but not to another player", async () => {
        const { rerender } = render(<Dock account={FAKE_ACCOUNT} />);
        await join();
        await openPlayers();
        expect(screen.queryByRole("button", { name: /pour tous/ })).not.toBeInTheDocument();

        rerender(<Dock account={{ ...FAKE_ACCOUNT, role: "MODERATOR" }} />);
        expect(screen.getByRole("button", { name: /pour tous/ })).toBeInTheDocument();
    });

    it("tells a cut player that the microphone is blocked", async () => {
        const { rerender } = render(<Dock />);
        await join();
        rerender(<Dock players={[player("p1", "Alice", true)]} />);

        expect(screen.getByRole("button", { name: "Micro bloqué" })).toBeDisabled();
        expect(screen.getByRole("status")).toHaveTextContent("t'a coupé");
    });
});

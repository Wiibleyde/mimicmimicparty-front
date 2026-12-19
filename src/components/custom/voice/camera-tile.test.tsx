import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useVoiceCamera } from "@/hooks/voice/use-voice-camera";
import { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import { getLobbySession, storeLobbySession } from "@/lib/lobby/session";
import type { RoomPlayer } from "@/lib/ws/protocol";
import { FakeAuth } from "@/test/fake-auth";
import { CAMERA_RIGHT, Room } from "@/test/fake-livekit";
import { createFakeStream, installMicrophoneEnvironment } from "@/test/fake-microphone";
import CameraTile from "./camera-tile";
import VoiceDock from "./voice-dock";

vi.mock("livekit-client", () => import("@/test/fake-livekit"));

const { getUserMedia } = installMicrophoneEnvironment();
const send = vi.fn(() => true);
const fetchMock = vi.fn();

const player = (id: string, nickname: string, fields: Partial<RoomPlayer> = {}): RoomPlayer => ({
    id,
    nickname,
    color: "chart-1",
    userId: null,
    avatarUrl: null,
    lobbyReady: true,
    connected: true,
    voiceMuted: false,
    cameraOn: false,
    ...fields,
});

const ALICE = player("p1", "Alice");
const BOB = player("p2", "Bob", { cameraOn: true });
const ROOM = [ALICE, BOB];

type RoomVoiceProps = { players?: RoomPlayer[]; turn?: string | null };

const RoomVoice = ({ players = ROOM, turn = null }: RoomVoiceProps) => {
    const voice = useVoiceChat({
        roomCode: "12345",
        sessionToken: "session-1",
        available: true,
        open: false,
    });
    const camera = useVoiceCamera({
        roomCode: "12345",
        connection: voice.connection,
        cameraPlayerId: turn,
        self: players[0],
        send,
    });
    const room = { roomCode: "12345", sessionToken: "session-1", selfId: "p1", players };
    return (
        <FakeAuth account={null}>
            <CameraTile voice={voice} camera={camera} {...room} />
            <VoiceDock voice={voice} camera={camera} open={false} isHost={false} {...room} />
        </FakeAuth>
    );
};

const join = async () => {
    await userEvent.click(screen.getByRole("button", { name: "Rejoindre le vocal" }));
    await screen.findByRole("button", { name: "Quitter le chat vocal" });
};
const turnOn = async () => {
    await userEvent.click(screen.getByRole("button", { name: "Caméra" }));
    await userEvent.click(screen.getByRole("button", { name: "Activer ma caméra" }));
};

beforeEach(() => {
    Room.connectError = null;
    send.mockClear();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => Response.json({ url: "ws://voice", token: "t" }));
    Object.assign(navigator.mediaDevices, {
        enumerateDevices: async () => [
            { kind: "videoinput", deviceId: "front", label: "Avant" },
            { kind: "videoinput", deviceId: "back", label: "Arrière" },
            { kind: "audioinput", deviceId: "mic", label: "Micro" },
        ],
    });
    sessionStorage.clear();
    storeLobbySession("12345", {
        pseudo: "Alice",
        color: "chart-1",
        token: "t",
        sessionToken: "session-1",
        playerId: "p1",
        hostId: "p2",
    });
});

describe("own camera", () => {
    it("stays off until the player has read who sees it and turned it on", async () => {
        getUserMedia.mockResolvedValue(createFakeStream({ deviceId: "front" }).stream);
        render(<RoomVoice />);
        await join();
        await userEvent.click(screen.getByRole("button", { name: "Caméra" }));
        expect(screen.getByText(/jamais le public ni l'overlay/)).toBeInTheDocument();
        expect(getUserMedia).not.toHaveBeenCalled();
        expect(send).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole("button", { name: "Activer ma caméra" }));
        expect(await screen.findByLabelText("Aperçu de ta caméra")).toBeInTheDocument();
        expect(getUserMedia.mock.calls[0]?.[0]).toMatchObject({
            video: { height: { max: 480 }, frameRate: { max: 15 } },
        });
        expect(send).toHaveBeenLastCalledWith({ type: "set_camera", payload: { on: true } });
    });

    it("stops the device at once, and when the player leaves the voice chat", async () => {
        const first = createFakeStream();
        const second = createFakeStream();
        getUserMedia.mockResolvedValueOnce(first.stream).mockResolvedValueOnce(second.stream);
        render(<RoomVoice />);
        await join();
        await turnOn();
        await userEvent.click(await screen.findByRole("button", { name: "Couper la caméra" }));
        expect(first.track.stop).toHaveBeenCalled();

        await turnOn();
        await screen.findByRole("button", { name: "Couper la caméra" });
        await userEvent.click(screen.getByRole("button", { name: "Quitter le chat vocal" }));
        await waitFor(() => expect(second.track.stop).toHaveBeenCalled());
    });

    it("switches to another device and releases the first one", async () => {
        const first = createFakeStream({ deviceId: "front" });
        getUserMedia
            .mockResolvedValueOnce(first.stream)
            .mockResolvedValueOnce(createFakeStream({ deviceId: "back" }).stream);
        render(<RoomVoice />);
        await join();
        await turnOn();
        await screen.findByRole("option", { name: "Arrière" });
        await userEvent.selectOptions(screen.getByLabelText("Caméra utilisée"), "Arrière");

        expect(first.track.stop).toHaveBeenCalled();
        expect(getUserMedia.mock.lastCall?.[0]).toMatchObject({
            video: { deviceId: { exact: "back" } },
        });
    });

    it("explains a refusal and stays in the voice chat", async () => {
        getUserMedia.mockRejectedValue(new DOMException("no", "NotAllowedError"));
        render(<RoomVoice />);
        await join();
        await turnOn();

        expect(await screen.findByRole("alert")).toHaveTextContent("Accès à la caméra refusé");
        expect(screen.getByRole("button", { name: "Quitter le chat vocal" })).toBeInTheDocument();
        expect(send).not.toHaveBeenCalled();
    });

    it("is blocked for a player cut by the host", async () => {
        render(<RoomVoice players={[player("p1", "Alice", { voiceMuted: true }), BOB]} />);
        await join();
        expect(screen.getByRole("button", { name: "Caméra bloquée" })).toBeDisabled();
    });

    it("shows the player their own image during their turn", async () => {
        getUserMedia.mockResolvedValue(createFakeStream().stream);
        const { rerender } = render(<RoomVoice />);
        await join();
        await turnOn();
        await screen.findByRole("button", { name: "Couper la caméra" });
        act(() => Room.last.allow(true, [CAMERA_RIGHT]));
        rerender(<RoomVoice turn="p1" />);

        expect(screen.getByLabelText("Ton image")).toBeInTheDocument();
        await waitFor(() => expect(Room.last.localParticipant.publishTrack).toHaveBeenCalledOnce());
    });
});

describe("camera of the player whose turn it is", () => {
    it("shows the image, then leaves no video in the page", async () => {
        const { rerender } = render(<RoomVoice turn="p2" />);
        await join();
        expect(screen.getByText("En attente de l'image")).toBeInTheDocument();
        const { track } = await act(async () => Room.last.publishCamera("p2"));
        const video = screen.getByLabelText("Image de Bob");
        expect(track.attach).toHaveBeenCalledWith(video);

        rerender(<RoomVoice />);
        expect(track.detach).toHaveBeenCalledWith(video);
        expect(document.querySelector("video")).toBeNull();
    });

    it("shows a placeholder without camera, and nothing at all if nobody uses one", async () => {
        const { rerender } = render(<RoomVoice turn="p1" />);
        await join();
        expect(screen.queryByRole("region", { name: /Caméra de/ })).not.toBeInTheDocument();

        const carol = player("p3", "Carol");
        rerender(<RoomVoice turn="p3" players={[...ROOM, carol]} />);
        expect(screen.getByText("Sans caméra")).toBeInTheDocument();

        rerender(<RoomVoice turn="p3" players={[ALICE, carol]} />);
        expect(screen.queryByText("Sans caméra")).not.toBeInTheDocument();
    });

    it("hides a camera and remembers it for the session", async () => {
        const { unmount } = render(<RoomVoice turn="p2" />);
        await join();
        const { publication } = await act(async () => Room.last.publishCamera("p2"));
        await userEvent.click(screen.getByRole("button", { name: "Masquer la caméra de Bob" }));
        expect(publication.isDesired).toBe(false);
        expect(document.querySelector("video")).toBeNull();
        expect(getLobbySession("12345")?.hiddenCameraIds).toEqual(["p2"]);

        unmount();
        render(<RoomVoice turn="p2" />);
        await join();
        const again = await act(async () => Room.last.publishCamera("p2"));
        expect(again.publication.isDesired).toBe(false);
    });

    it("reports a camera after a confirmation, and hides it", async () => {
        render(<RoomVoice turn="p2" />);
        await join();
        fetchMock.mockImplementation(async () => Response.json({ id: "r1" }, { status: 201 }));
        await userEvent.click(screen.getByRole("button", { name: "Signaler la caméra de Bob" }));
        expect(fetchMock).toHaveBeenCalledOnce();
        await userEvent.click(screen.getByRole("button", { name: /Confirmer : signaler/ }));

        expect(await screen.findByText(/Signalement envoyé/)).toBeInTheDocument();
        const [url, init] = fetchMock.mock.lastCall as [string, RequestInit];
        expect(url).toContain("/rooms/12345/reports");
        expect(JSON.parse(String(init.body))).toEqual({
            target: { type: "PLAYER", playerId: "p2", camera: true },
            reason: "OTHER",
        });
        expect(screen.getByRole("button", { name: "Afficher la caméra de Bob" })).toBeEnabled();
    });
});

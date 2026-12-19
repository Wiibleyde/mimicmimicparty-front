// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CAMERA_RIGHT, Room } from "@/test/fake-livekit";
import { createFakeStream } from "@/test/fake-microphone";
import { connectVoice } from "./voice-connection";

vi.mock("livekit-client", () => import("@/test/fake-livekit"));

const events = {
    onSpeakingChange: vi.fn(),
    onPlaybackBlocked: vi.fn(),
    onPublishFailed: vi.fn(),
    onRemoteCamera: vi.fn(),
    onCameraPaused: vi.fn(),
    onCameraFailed: vi.fn(),
    onLost: vi.fn(),
};

const settle = () => new Promise((resolve) => setTimeout(resolve));

async function join() {
    const voice = await connectVoice("ws://voice", "token", events);
    return { voice, room: Room.last, ...Room.last.localParticipant };
}

beforeEach(() => {
    vi.clearAllMocks();
    Room.connectError = null;
});

describe("sending the camera", () => {
    it("waits for the turn of the player and the right given by the server", async () => {
        const { voice, room, publishTrack, unpublishTrack } = await join();
        const { stream, track } = createFakeStream();
        voice.setCamera(stream);
        room.allow(true, [CAMERA_RIGHT]);
        voice.setCameraTurn("p2");
        await settle();
        expect(publishTrack).not.toHaveBeenCalled();

        voice.setCameraTurn("p1");
        await settle();
        expect(publishTrack).toHaveBeenCalledOnce();
        const [clone, options] = publishTrack.mock.calls[0] ?? [];
        expect(options).toMatchObject({
            source: "camera",
            simulcast: true,
            videoEncoding: { maxFramerate: 15 },
            videoSimulcastLayers: [{ height: 240, maxFramerate: 15 }],
        });

        voice.setCameraTurn(null);
        expect(clone?.stop).toHaveBeenCalled();
        await settle();
        expect(unpublishTrack).toHaveBeenCalledWith(clone);
        expect(track.stop).not.toHaveBeenCalled();
    });

    it("stops at once when the player turns it off", async () => {
        const { voice, room, publishTrack } = await join();
        voice.setCamera(createFakeStream().stream);
        voice.setCameraTurn("p1");
        room.allow(true, [CAMERA_RIGHT]);
        await settle();

        voice.setCamera(null);
        expect(publishTrack.mock.calls[0]?.[0].stop).toHaveBeenCalled();
    });

    it("never sends the microphone with the right of the camera, nor the reverse", async () => {
        const { voice, room, publishTrack } = await join();
        voice.setOpen(true);
        voice.setMicrophone(createFakeStream().stream);
        room.allow(true, [CAMERA_RIGHT]);
        await settle();
        expect(publishTrack).not.toHaveBeenCalled();

        voice.setMicrophone(null);
        voice.setCamera(createFakeStream().stream);
        voice.setCameraTurn("p1");
        room.allow(true);
        await settle();
        expect(publishTrack).not.toHaveBeenCalled();
    });
});

describe("receiving a camera", () => {
    it("subscribes only to the player whose turn it is", async () => {
        const { voice, room } = await join();
        const bob = room.publishCamera("p2");
        const carol = room.publishCamera("p3");
        voice.setCameraTurn("p2");
        expect(events.onRemoteCamera).toHaveBeenLastCalledWith({
            playerId: "p2",
            track: bob.track,
        });
        expect(carol.publication.setSubscribed).not.toHaveBeenCalled();

        voice.setCameraTurn(null);
        expect(bob.publication.isDesired).toBe(false);
        expect(events.onRemoteCamera).toHaveBeenLastCalledWith(null);
    });

    it("does not receive a hidden camera until it is shown again", async () => {
        const { voice, room } = await join();
        voice.setHiddenCameras(["p2"]);
        voice.setCameraTurn("p2");
        const { publication } = room.publishCamera("p2");
        expect(publication.isDesired).toBe(false);

        voice.setHiddenCameras([]);
        expect(publication.isDesired).toBe(true);
        voice.setHiddenCameras(["p2"]);
        expect(publication.isDesired).toBe(false);
    });
});

describe("low bandwidth", () => {
    it("drops every video for the rest of the turn and keeps the voice chat", async () => {
        const { voice, room } = await join();
        voice.setCameraTurn("p2");
        const { publication } = room.publishCamera("p2");

        room.changeQuality("poor");
        expect(publication.isDesired).toBe(false);
        expect(events.onCameraPaused).toHaveBeenLastCalledWith(true);
        room.changeQuality("excellent");
        expect(publication.isDesired).toBe(false);
        expect(events.onLost).not.toHaveBeenCalled();

        voice.setCameraTurn(null);
        voice.setCameraTurn("p2");
        expect(events.onCameraPaused).toHaveBeenLastCalledWith(false);
        expect(publication.isDesired).toBe(true);
    });

    it("does not send a camera over a bad connection", async () => {
        const { voice, room, publishTrack } = await join();
        voice.setCamera(createFakeStream().stream);
        room.allow(true, [CAMERA_RIGHT]);
        room.changeQuality("poor");
        voice.setCameraTurn("p1");
        await settle();
        expect(publishTrack).not.toHaveBeenCalled();
    });
});

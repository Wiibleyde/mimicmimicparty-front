// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Room } from "@/test/fake-livekit";
import { createFakeStream, deferred } from "@/test/fake-microphone";
import { connectVoice } from "./voice-connection";

vi.mock("livekit-client", () => import("@/test/fake-livekit"));

const events = {
    onSpeakingChange: vi.fn(),
    onPlaybackBlocked: vi.fn(),
    onPublishFailed: vi.fn(),
    onLost: vi.fn(),
};

const settle = () => new Promise((resolve) => setTimeout(resolve));

async function join() {
    const voice = await connectVoice("ws://voice", "token", events);
    const { publishTrack, unpublishTrack } = Room.last.localParticipant;
    return { voice, room: Room.last, publishTrack, unpublishTrack };
}

async function speak() {
    const joined = await join();
    const { stream, track } = createFakeStream();
    joined.voice.setOpen(true);
    joined.voice.setMicrophone(stream);
    joined.room.allow(true);
    await settle();
    const clone = joined.publishTrack.mock.calls[0]?.[0] as MediaStreamTrack;
    return { ...joined, stream, track, clone };
}

beforeEach(() => {
    vi.clearAllMocks();
    Room.connectError = null;
});

describe("publishing the microphone", () => {
    it("publishes a copy of the game track, only once every condition is met", async () => {
        const { voice, room, publishTrack } = await join();
        const { stream, track } = createFakeStream();

        voice.setOpen(true);
        room.allow(true);
        await settle();
        expect(publishTrack).not.toHaveBeenCalled();

        voice.setMicrophone(stream);
        await settle();
        expect(publishTrack).toHaveBeenCalledOnce();
        expect(publishTrack.mock.calls[0]?.[0]).not.toBe(track);
    });

    it("waits for the right to speak given by the server", async () => {
        const { voice, publishTrack } = await join();
        voice.setOpen(true);
        voice.setMicrophone(createFakeStream().stream);
        await settle();

        expect(publishTrack).not.toHaveBeenCalled();
    });

    it("stops at once when the phase closes, without touching the game track", async () => {
        const { voice, clone, track, unpublishTrack } = await speak();

        voice.setOpen(false);
        expect(clone.stop).toHaveBeenCalled();
        await settle();

        expect(unpublishTrack).toHaveBeenCalledWith(clone);
        expect(track.stop).not.toHaveBeenCalled();
    });

    it("speaks again by itself when the phase opens", async () => {
        const { voice, publishTrack } = await speak();

        voice.setOpen(false);
        voice.setOpen(true);
        await settle();
        voice.setOpen(false);
        await settle();
        voice.setOpen(true);
        await settle();

        expect(publishTrack.mock.calls.length).toBeGreaterThan(1);
        expect(publishTrack.mock.lastCall?.[0]).toHaveProperty("stop.mock.calls.length", 0);
    });

    it("publishes again after the server took the right back and returned it", async () => {
        const { room, clone, publishTrack } = await speak();

        room.allow(false);
        expect(clone.stop).toHaveBeenCalled();
        await settle();
        room.allow(true);
        await settle();

        expect(publishTrack).toHaveBeenCalledTimes(2);
    });

    it("stays silent when the phase closes during the publication", async () => {
        const { voice, room, publishTrack, unpublishTrack } = await join();
        const publication = deferred<void>();
        publishTrack.mockReturnValueOnce(publication.promise);
        voice.setOpen(true);
        room.allow(true);
        voice.setMicrophone(createFakeStream().stream);
        await settle();

        voice.setOpen(false);
        publication.reject(new Error("insufficient permissions"));
        await settle();

        expect(events.onPublishFailed).not.toHaveBeenCalled();
        expect(unpublishTrack).not.toHaveBeenCalled();
        expect(publishTrack).toHaveBeenCalledOnce();
    });

    it("reports a publication that fails while the phase is open", async () => {
        const { voice, room, publishTrack } = await join();
        publishTrack.mockRejectedValueOnce(new Error("boom"));
        voice.setOpen(true);
        room.allow(true);
        voice.setMicrophone(createFakeStream().stream);
        await settle();

        expect(events.onPublishFailed).toHaveBeenCalledOnce();
    });
});

describe("hearing the others", () => {
    it("plays them only while the phase is open", async () => {
        const { voice, room } = await join();
        const { element } = room.addSpeaker("p2");
        expect(element.isConnected).toBe(true);
        expect(element.muted).toBe(true);

        voice.setOpen(true);
        expect(element.muted).toBe(false);

        voice.setOpen(false);
        expect(element.muted).toBe(true);
    });

    it("removes the audio element of a player who stops", async () => {
        const { room } = await join();
        const { element, track } = room.addSpeaker("p2");

        room.emit("trackUnsubscribed", track);

        expect(element.isConnected).toBe(false);
    });

    it("keeps a muted player silent when the phase opens, and for their next track", async () => {
        const { voice, room } = await join();
        voice.setVolume("p2", 0);
        voice.setOpen(true);
        const bob = room.addSpeaker("p2");
        const carol = room.addSpeaker("p3");

        expect(bob.element.muted).toBe(true);
        expect(carol.element.muted).toBe(false);

        voice.setVolume("p2", 0.5);
        expect(bob.element.muted).toBe(false);
        expect(bob.setVolume).toHaveBeenLastCalledWith(0.5);
    });

    it("tells who is speaking", async () => {
        const { room } = await join();
        room.emit("activeSpeakersChanged", [{ identity: "p2" }]);

        expect(events.onSpeakingChange).toHaveBeenCalledWith(["p2"]);
    });
});

describe("leaving", () => {
    it("stops the microphone without reporting a loss", async () => {
        const { voice, room, clone } = await speak();
        voice.close();

        expect(clone.stop).toHaveBeenCalled();
        expect(room.disconnect).toHaveBeenCalled();
        expect(events.onLost).not.toHaveBeenCalled();
    });

    it("reports a connection closed by the server and stops the microphone", async () => {
        const { room, clone } = await speak();
        room.emit("disconnected");

        expect(clone.stop).toHaveBeenCalled();
        expect(events.onLost).toHaveBeenCalledOnce();
    });

    it("rejects when the server does not answer", async () => {
        Room.connectError = new Error("timeout");

        await expect(connectVoice("ws://voice", "token", events)).rejects.toThrow("timeout");
        expect(events.onLost).not.toHaveBeenCalled();
    });

    it("retire de la page le lecteur d'un joueur qui coupe son micro", async () => {
        await connectVoice("ws://voice", "jeton", {
            onSpeakingChange: vi.fn(),
            onPlaybackBlocked: vi.fn(),
            onPublishFailed: vi.fn(),
            onLost: vi.fn(),
        });
        const { element, track } = Room.last.addSpeaker("p2");
        expect(element.isConnected).toBe(true);

        Room.last.emit("trackUnsubscribed", track);
        expect(element.isConnected).toBe(false);
    });
});

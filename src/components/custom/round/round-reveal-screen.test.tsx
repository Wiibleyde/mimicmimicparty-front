import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AudioPlayer } from "@/hooks/audio/use-audio-player";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import RoundRevealScreen from "./round-reveal-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));
vi.mock("@/hooks/audio/use-audio-peaks", () => ({ useAudioPeaks: () => [] }));
vi.mock("@/hooks/audio/use-audio-player", () => ({ useAudioPlayer: vi.fn() }));

function fakePlayer(): AudioPlayer {
    return {
        status: "idle",
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        play: vi.fn(),
        pause: vi.fn(),
        toggle: vi.fn(),
        stop: vi.fn(),
    };
}

const SOUND_URL = "/sounds/s1.mp3";
const defaults = {
    roundNumber: 2,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
    revealedNickname: "Bob",
    revealedIsSelf: false,
    score: { total: 82, pitch: 88, rhythm: 67 },
    soundUrl: SOUND_URL,
    nextStep: null,
};

describe("RoundRevealScreen autoplay", () => {
    let originalPlayer: AudioPlayer;
    let takePlayer: AudioPlayer;

    beforeEach(() => {
        originalPlayer = fakePlayer();
        takePlayer = fakePlayer();
        vi.mocked(useAudioPlayer).mockImplementation((src) =>
            src === SOUND_URL ? originalPlayer : takePlayer,
        );
    });

    it("plays the revealed take once mounted", () => {
        render(<RoundRevealScreen {...defaults} takeUrl="/takes/p2.mp3" />);

        expect(takePlayer.play).toHaveBeenCalledTimes(1);
        expect(originalPlayer.play).not.toHaveBeenCalled();
    });

    it("does not try to play when there is no take", () => {
        render(<RoundRevealScreen {...defaults} takeUrl={null} />);

        expect(takePlayer.play).not.toHaveBeenCalled();
    });

    it("plays the take even when the revealed player is the current player", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                takeUrl="/takes/p1.mp3"
                revealedIsSelf
                revealedNickname="Alice"
            />,
        );

        expect(takePlayer.play).toHaveBeenCalledTimes(1);
    });
});

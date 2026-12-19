import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { type AudioPlayer, useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { chainSteps } from "@/lib/telephone/chain-steps";
import { chainLink } from "@/test/chain-links";
import ChainRevealScreen from "./chain-reveal-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));
vi.mock("@/hooks/audio/use-audio-player", () => ({ useAudioPlayer: vi.fn() }));

const SOUND_URL = "/sounds/s1/playback.mp3";
const TAKE_A = "/takes/a.mp3";
const TAKE_B = "/takes/b.mp3";
const links = [
    chainLink("a", { status: "done", takeUrl: TAKE_A, originalScore: 70, previousScore: 70 }),
    chainLink("b", { status: "done", sourcePlayerId: "a" }),
];
const steps = chainSteps({ activePlayerId: null, sourceUrl: null, links }, "b", (id) =>
    id === "a" ? "Alice" : "Bob",
);

const defaults = {
    roundNumber: 1,
    roundTotal: 3,
    players: [],
    revealedNickname: "Alice",
    revealedIsSelf: false,
    sourceLabel: "le son original",
    score: { total: 70, pitch: 75, rhythm: 60 },
    rule: "echo" as const,
    boostedTotal: null,
    links,
    revealOrder: ["a", "b"],
    steps,
    isLastReveal: false,
    nextStep: null,
    hostControls: null,
    favorite: null,
};

let players: Map<string | null, AudioPlayer>;

function playerFor(src: string | null): AudioPlayer {
    const existing = players.get(src);
    if (existing) return existing;
    const player: AudioPlayer = {
        status: "idle",
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        play: vi.fn(),
        pause: vi.fn(),
        toggle: vi.fn(),
        stop: vi.fn(),
    };
    players.set(src, player);
    return player;
}

describe("ChainRevealScreen", () => {
    beforeEach(() => {
        players = new Map();
        vi.mocked(useAudioPlayer).mockImplementation((src) => ({ ...playerFor(src) }));
    });

    it("plays the original sound, then the first take once the original has ended", () => {
        const { rerender } = render(
            <ChainRevealScreen {...defaults} autoplayUrls={[SOUND_URL, TAKE_A]} />,
        );
        expect(playerFor(SOUND_URL).play).toHaveBeenCalledTimes(1);
        expect(playerFor(TAKE_A).play).not.toHaveBeenCalled();

        Object.assign(playerFor(SOUND_URL), { status: "playing", isPlaying: true });
        rerender(<ChainRevealScreen {...defaults} autoplayUrls={[SOUND_URL, TAKE_A]} />);
        Object.assign(playerFor(SOUND_URL), { status: "idle", isPlaying: false });
        rerender(<ChainRevealScreen {...defaults} autoplayUrls={[SOUND_URL, TAKE_A]} />);

        expect(playerFor(TAKE_A).play).toHaveBeenCalledTimes(1);
    });

    it("shows the drift curve and the scores of the revealed links only", () => {
        render(<ChainRevealScreen {...defaults} autoplayUrls={[TAKE_B]} />);

        expect(screen.getByRole("img", { name: "Courbe de dérive : 100, 70" })).toBeInTheDocument();
        expect(screen.getByText("70", { selector: "p" })).toHaveTextContent("70/100");
        expect(screen.getByText("À venir")).toBeInTheDocument();
    });

    it("marks the take of a player who left as never revealed", () => {
        render(<ChainRevealScreen {...defaults} revealOrder={["a"]} autoplayUrls={[TAKE_B]} />);

        expect(screen.getByText("Parti")).toBeInTheDocument();
        expect(screen.queryByText("À venir")).not.toBeInTheDocument();
    });

    it("replays a revealed take on demand", async () => {
        render(<ChainRevealScreen {...defaults} autoplayUrls={[TAKE_B]} />);

        await userEvent.click(screen.getByRole("button", { name: "Réécouter la prise de Alice" }));

        expect(playerFor(TAKE_A).play).toHaveBeenCalledTimes(1);
    });

    it("lets the host move on in manual mode", async () => {
        const onNext = vi.fn();
        render(
            <ChainRevealScreen
                {...defaults}
                autoplayUrls={[TAKE_B]}
                hostControls={{
                    onNext,
                    advancing: false,
                    onRevealPlayer: vi.fn(),
                    previousPlayerId: null,
                }}
            />,
        );

        await userEvent.click(screen.getByRole("button", { name: "Prise suivante" }));

        expect(onNext).toHaveBeenCalledTimes(1);
        expect(screen.queryByText(/L'hôte passe à la suite/)).not.toBeInTheDocument();
    });

    it("offers the ranking on the last reveal and a way back to the previous take", async () => {
        const onRevealPlayer = vi.fn();
        render(
            <ChainRevealScreen
                {...defaults}
                autoplayUrls={[TAKE_B]}
                isLastReveal
                hostControls={{
                    onNext: vi.fn(),
                    advancing: false,
                    onRevealPlayer,
                    previousPlayerId: "a",
                }}
            />,
        );

        expect(screen.getByRole("button", { name: "Voir le classement" })).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Précédent" }));

        expect(onRevealPlayer).toHaveBeenCalledWith("a");
    });

    it("tells the guests to wait for the host in manual mode", () => {
        render(<ChainRevealScreen {...defaults} autoplayUrls={[TAKE_B]} />);

        expect(screen.getByText(/L'hôte passe à la suite/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Prise suivante" })).not.toBeInTheDocument();
    });
});

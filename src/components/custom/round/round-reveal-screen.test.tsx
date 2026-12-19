import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AudioPlayer } from "@/hooks/audio/use-audio-player";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import RoundRevealScreen from "./round-reveal-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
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
    rule: "echo" as const,
    boostedTotal: null,
    soundId: "s1",
    soundUrl: SOUND_URL,
    takeUrl: null,
    nextStep: null,
    hostControls: null,
    favorite: null,
    isFirstReveal: true,
    isLastReveal: false,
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

    it("ne relance pas la prise si le parent se re-rend sans changer de joueur révélé", () => {
        const { rerender } = render(<RoundRevealScreen {...defaults} takeUrl="/takes/p2.mp3" />);
        expect(takePlayer.play).toHaveBeenCalledTimes(1);

        rerender(
            <RoundRevealScreen
                {...defaults}
                takeUrl="/takes/p2.mp3"
                players={[{ name: "Toi", score: 42 }]}
            />,
        );

        expect(takePlayer.play).toHaveBeenCalledTimes(1);
    });

    it("ne joue pas automatiquement la prise après le premier reveal", () => {
        render(<RoundRevealScreen {...defaults} takeUrl="/takes/p2.mp3" isFirstReveal={false} />);

        expect(takePlayer.play).not.toHaveBeenCalled();
    });
});

describe("RoundRevealScreen host controls", () => {
    beforeEach(() => {
        vi.mocked(useAudioPlayer).mockImplementation(() => fakePlayer());
    });

    it("affiche « Prise suivante » pour l'hôte, qui envoie next", () => {
        const onNext = vi.fn();
        render(
            <RoundRevealScreen
                {...defaults}
                hostControls={{
                    onNext,
                    advancing: false,
                    onRevealPlayer: vi.fn(),
                    previousPlayerId: null,
                }}
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Prise suivante" }));
        expect(onNext).toHaveBeenCalled();
    });

    it("n'affiche pas de bouton Prise suivante pour un invité", () => {
        render(<RoundRevealScreen {...defaults} hostControls={null} />);
        expect(screen.queryByRole("button", { name: "Prise suivante" })).not.toBeInTheDocument();
    });

    it("désactive le bouton Prise suivante tant que l'étape suivante n'est pas arrivée", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                hostControls={{
                    onNext: vi.fn(),
                    advancing: true,
                    onRevealPlayer: vi.fn(),
                    previousPlayerId: null,
                }}
            />,
        );
        expect(screen.getByRole("button", { name: "Prise suivante" })).toBeDisabled();
    });

    it("propose de voir le classement sur la dernière prise", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                isLastReveal
                hostControls={{
                    onNext: vi.fn(),
                    advancing: false,
                    onRevealPlayer: vi.fn(),
                    previousPlayerId: null,
                }}
            />,
        );
        expect(screen.getByRole("button", { name: "Voir le classement" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Prise suivante" })).not.toBeInTheDocument();
    });

    it("le bouton Précédent envoie reveal_player pour le joueur précédent", () => {
        const onRevealPlayer = vi.fn();
        render(
            <RoundRevealScreen
                {...defaults}
                hostControls={{
                    onNext: vi.fn(),
                    advancing: false,
                    onRevealPlayer,
                    previousPlayerId: "alice",
                }}
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Précédent" }));
        expect(onRevealPlayer).toHaveBeenCalledWith("alice");
    });

    it("pas de bouton Précédent pour le premier joueur révélé", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                hostControls={{
                    onNext: vi.fn(),
                    advancing: false,
                    onRevealPlayer: vi.fn(),
                    previousPlayerId: null,
                }}
            />,
        );
        expect(screen.queryByRole("button", { name: "Précédent" })).not.toBeInTheDocument();
    });

    it("montre 'L'hôte passe à la suite' à un invité en mode manuel", () => {
        render(<RoundRevealScreen {...defaults} nextStep={null} hostControls={null} />);
        expect(screen.getByText(/L'hôte passe à la suite/)).toBeInTheDocument();
    });

    it("ne montre pas de message d'attente à l'hôte en mode manuel", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                nextStep={null}
                hostControls={{
                    onNext: vi.fn(),
                    advancing: false,
                    onRevealPlayer: vi.fn(),
                    previousPlayerId: null,
                }}
            />,
        );
        expect(screen.queryByText(/L'hôte passe à la suite/)).not.toBeInTheDocument();
    });

    it("ne montre pas de message d'attente en mode auto", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                nextStep={{ label: "Prochaine prise", secondsLeft: 3 }}
                hostControls={null}
            />,
        );
        expect(screen.queryByText(/L'hôte passe à la suite/)).not.toBeInTheDocument();
    });
});

describe("RoundRevealScreen favorite", () => {
    beforeEach(() => {
        vi.mocked(useAudioPlayer).mockImplementation(() => fakePlayer());
    });

    it("lets the player pick the revealed take as favorite", () => {
        const onPick = vi.fn();
        render(
            <RoundRevealScreen
                {...defaults}
                takeUrl={null}
                favorite={{ chosen: false, currentChoice: "Chloé", onPick }}
            />,
        );

        const button = screen.getByRole("button", { name: "Coup de cœur" });
        fireEvent.click(button);

        expect(onPick).toHaveBeenCalledTimes(1);
        expect(button.getAttribute("aria-pressed")).toBe("false");
        expect(screen.getByText("Ton coup de cœur actuel : Chloé")).toBeTruthy();
    });

    it("shows the take already picked as favorite", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                takeUrl={null}
                favorite={{ chosen: true, currentChoice: "Bob", onPick: vi.fn() }}
            />,
        );

        const button = screen.getByRole("button", { name: "Coup de cœur" });
        expect(button.getAttribute("aria-pressed")).toBe("true");
        expect(button).toBeDisabled();
        expect(screen.queryByText(/actuel/)).toBeNull();
    });

    it("hides the button on the player's own take", () => {
        render(<RoundRevealScreen {...defaults} takeUrl={null} revealedIsSelf />);

        expect(screen.queryByRole("button", { name: /coup de cœur/i })).toBeNull();
    });

    it("grades the take alone and shows the wheel boost apart", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                takeUrl={null}
                rule="double"
                score={{ total: 82, pitch: 88, rhythm: 67 }}
                boostedTotal={164}
            />,
        );

        expect(screen.getByText("82")).toBeInTheDocument();
        expect(screen.getByText("Belle imitation")).toBeInTheDocument();
        expect(screen.getByText("×2 : 164 pts")).toBeInTheDocument();
    });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundListeningScreen from "./round-listening-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const defaults = {
    roundNumber: 2,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
    status: "pending" as const,
    waveform: [0.2, 0.4],
    currentTime: 0,
    duration: 0,
};

describe("RoundListeningScreen", () => {
    it("shows the round and the listening title", () => {
        render(<RoundListeningScreen {...defaults} />);

        expect(screen.getByText("Manche 2 / 3")).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("Écoute bien !");
    });

    it("shows an error title when playback fails", () => {
        render(<RoundListeningScreen {...defaults} status="error" />);

        expect(screen.getByRole("status")).toHaveTextContent("Le son n'a pas pu être joué");
    });
});

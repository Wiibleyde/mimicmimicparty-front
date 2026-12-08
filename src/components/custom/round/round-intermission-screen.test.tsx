import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundIntermissionScreen from "./round-intermission-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

const defaults = {
    roomCode: "12345",
    roundNumber: 2,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
};

describe("RoundIntermissionScreen", () => {
    it("shows the countdown to the next step", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={3} />);

        expect(screen.getByText("Manche 2 / 3")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("shows that the game is over without a deadline", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={null} />);

        expect(screen.getByText(/Partie terminée/)).toBeInTheDocument();
    });
});

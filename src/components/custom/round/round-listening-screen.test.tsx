import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundListeningScreen from "./round-listening-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

const defaults = {
    roomCode: "12345",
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
        expect(screen.getByText("Écoute bien.")).toBeInTheDocument();
    });

    it("shows an error title when playback fails", () => {
        render(<RoundListeningScreen {...defaults} status="error" />);

        expect(screen.getByText("Son impossible à jouer.")).toBeInTheDocument();
    });
});

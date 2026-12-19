import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { wheelRule } from "@/lib/wheel/wheel-rules";
import RoundWheelScreen from "./round-wheel-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const defaults = {
    roomCode: "12345",
    roundNumber: 1,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
    rotorRef: null,
};

describe("RoundWheelScreen", () => {
    it("shows the wheel with every rule while it spins", () => {
        render(<RoundWheelScreen {...defaults} rule={null} />);

        expect(
            screen.getByRole("img", { name: "Roue des bonus et sabotages" }),
        ).toBeInTheDocument();
        expect(screen.getByText("×2")).toBeInTheDocument();
        expect(screen.queryByText("Sabotage")).not.toBeInTheDocument();
    });

    it("explains the drawn rule once the wheel has landed", () => {
        render(<RoundWheelScreen {...defaults} rule={wheelRule("echo")} />);

        expect(screen.getByText("Sabotage")).toBeInTheDocument();
        expect(screen.getByText(/Le son résonne/)).toBeInTheDocument();
    });
});

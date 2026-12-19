import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SoundPositionCard from "./sound-position-card";

const renderCard = (elapsedSeconds: number) =>
    render(
        <SoundPositionCard
            referenceBars={[100, 50, 80, 20]}
            onsets={[0, 0.5]}
            voiceBars={[40, 20]}
            slots={8}
            elapsedSeconds={elapsedSeconds}
            maxSeconds={5}
        />,
    );

describe("SoundPositionCard", () => {
    it("puts the cursor at the start when the take starts", () => {
        renderCard(0);

        expect(screen.getByTestId("cursor")).toHaveStyle({ left: "0%" });
    });

    it("moves the cursor with the elapsed time", () => {
        renderCard(2.5);

        expect(screen.getByTestId("cursor")).toHaveStyle({ left: "50%" });
    });

    it("puts the cursor at the end when maxSeconds is reached", () => {
        renderCard(5);

        expect(screen.getByTestId("cursor")).toHaveStyle({ left: "100%" });
    });

    it("marks each attack of the original sound", () => {
        renderCard(1);

        const marks = screen.getAllByTestId("onset");
        expect(marks).toHaveLength(2);
        expect(marks[1]).toHaveStyle({ left: "50%" });
    });

    it("colors the original bars the cursor has passed", () => {
        renderCard(1.25);

        const original = screen.getByRole("progressbar", { name: "Son à imiter" });
        const bars = Array.from(original.querySelectorAll("span"));
        expect(bars.map((bar) => bar.classList.contains("bg-chart-3"))).toEqual([
            true,
            true,
            false,
            false,
        ]);
    });

    it("shows the elapsed time over the take duration", () => {
        renderCard(2.1);

        expect(screen.getByText(/2,1 s \/ 5,0 s/)).toBeInTheDocument();
    });
});

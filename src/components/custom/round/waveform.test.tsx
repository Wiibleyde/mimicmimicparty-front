import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Waveform, { MAX_BAR_HEIGHT } from "./waveform";

const barsOf = (progressbar: HTMLElement) => Array.from(progressbar.children) as HTMLElement[];

describe("Waveform", () => {
    it("scales bars to the default max height", () => {
        render(<Waveform bars={[MAX_BAR_HEIGHT / 2, MAX_BAR_HEIGHT]} progress={0} />);

        expect(barsOf(screen.getByRole("progressbar")).map((bar) => bar.style.height)).toEqual([
            "50%",
            "100%",
        ]);
    });

    it("scales bars to a custom max height", () => {
        render(<Waveform bars={[19, 76]} progress={0} maxBarHeight={76} />);

        expect(barsOf(screen.getByRole("progressbar")).map((bar) => bar.style.height)).toEqual([
            "25%",
            "100%",
        ]);
    });

    it("colors the played bars only", () => {
        render(<Waveform bars={[10, 10, 10, 10]} progress={0.5} playedClassName="bg-chart-3" />);

        expect(
            barsOf(screen.getByRole("progressbar")).map((bar) =>
                bar.classList.contains("bg-chart-3"),
            ),
        ).toEqual([true, true, false, false]);
    });

    it("exposes its label and progress", () => {
        render(<Waveform bars={[10]} progress={0.25} label="Prise en cours" />);

        expect(screen.getByRole("progressbar", { name: "Prise en cours" })).toHaveAttribute(
            "aria-valuenow",
            "25",
        );
    });

    describe("with slots", () => {
        const cellsOf = (progressbar: HTMLElement) =>
            Array.from(progressbar.children) as HTMLElement[];

        it("gives every slot a cell and leaves the missing bars empty", () => {
            render(<Waveform bars={[50, 100]} slots={4} progress={0} />);

            const cells = cellsOf(screen.getByRole("progressbar"));
            expect(cells.map((cell) => cell.children.length)).toEqual([1, 1, 0, 0]);
        });

        it("colors a bar only once the progress has fully passed it", () => {
            render(
                <Waveform
                    bars={[10, 10, 10, 10]}
                    slots={4}
                    progress={0.49}
                    playedClassName="bg-chart-3"
                />,
            );

            const cells = cellsOf(screen.getByRole("progressbar"));
            expect(
                cells.map((cell) => cell.firstElementChild?.classList.contains("bg-chart-3")),
            ).toEqual([true, false, false, false]);
        });
    });
});

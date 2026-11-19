import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundsSelector from "./rounds-selector";

describe("RoundsSelector", () => {
    it("steps the value up and down", () => {
        const onChange = vi.fn();
        render(<RoundsSelector value={3} onChange={onChange} />);

        fireEvent.click(screen.getByRole("button", { name: "Une manche de plus" }));
        fireEvent.click(screen.getByRole("button", { name: "Une manche de moins" }));

        expect(onChange).toHaveBeenNthCalledWith(1, 4);
        expect(onChange).toHaveBeenNthCalledWith(2, 2);
    });

    it("disables the buttons at the bounds", () => {
        const { rerender } = render(<RoundsSelector value={1} onChange={() => {}} />);
        expect(screen.getByRole("button", { name: "Une manche de moins" })).toBeDisabled();

        rerender(<RoundsSelector value={10} onChange={() => {}} />);
        expect(screen.getByRole("button", { name: "Une manche de plus" })).toBeDisabled();
    });

    it("disables both buttons when the whole selector is disabled", () => {
        render(<RoundsSelector value={3} onChange={() => {}} disabled />);

        expect(screen.getByRole("button", { name: "Une manche de moins" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Une manche de plus" })).toBeDisabled();
    });
});

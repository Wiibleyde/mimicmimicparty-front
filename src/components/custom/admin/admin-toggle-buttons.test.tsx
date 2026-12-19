import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AdminToggleButtons from "@/components/custom/admin/admin-toggle-buttons";

describe("AdminToggleButtons", () => {
    it("changes the value without submitting the surrounding form", async () => {
        const onChange = vi.fn();
        const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
        render(
            <form onSubmit={onSubmit}>
                <AdminToggleButtons
                    values={["A", "B"] as const}
                    labels={{ A: "Un", B: "Deux" }}
                    value="A"
                    onChange={onChange}
                />
            </form>,
        );

        await userEvent.click(screen.getByRole("button", { name: "Deux" }));

        expect(onChange).toHaveBeenCalledWith("B");
        expect(onSubmit).not.toHaveBeenCalled();
    });
});

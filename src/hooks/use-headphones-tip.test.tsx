import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { useHeadphonesTip } from "./use-headphones-tip";

function Harness() {
    useHeadphonesTip();
    return null;
}

const renderWithToaster = () =>
    render(
        <Toaster>
            <Harness />
        </Toaster>,
    );

describe("useHeadphonesTip", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("shows the tip", async () => {
        renderWithToaster();
        expect(await screen.findByText("Mets un casque")).toBeInTheDocument();
    });

    it("hides the tip after 5 seconds", async () => {
        vi.useFakeTimers();
        renderWithToaster();
        expect(screen.getByText("Mets un casque")).toBeInTheDocument();

        await act(async () => {
            await vi.advanceTimersByTimeAsync(6000);
        });
        expect(screen.queryByText("Mets un casque")).not.toBeInTheDocument();
    });

    it("does not show the tip again once headphones are confirmed", async () => {
        const { unmount } = renderWithToaster();
        await userEvent.click(await screen.findByRole("button", { name: "J'utilise un casque" }));

        unmount();
        renderWithToaster();
        expect(screen.queryByText("Mets un casque")).not.toBeInTheDocument();
    });
});

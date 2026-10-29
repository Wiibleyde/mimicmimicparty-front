import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { useHeadphonesTip } from "./use-headphones-tip";

const TIP_TITLE = "Mets un casque";
const CONFIRM_BUTTON = { name: "J'utilise un casque" };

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

const advanceTimers = (ms: number) =>
    act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });

describe("useHeadphonesTip", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("shows the tip", async () => {
        renderWithToaster();
        expect(await screen.findByText(TIP_TITLE)).toBeInTheDocument();
    });

    it("keeps the tip visible before 5 seconds", async () => {
        vi.useFakeTimers();
        renderWithToaster();

        await advanceTimers(4000);
        expect(screen.getByText(TIP_TITLE)).toBeInTheDocument();
    });

    it("hides the tip after 5 seconds", async () => {
        vi.useFakeTimers();
        renderWithToaster();
        expect(screen.getByText(TIP_TITLE)).toBeInTheDocument();

        await advanceTimers(6000);
        expect(screen.queryByText(TIP_TITLE)).not.toBeInTheDocument();
    });

    it("keeps the tip while it has focus", async () => {
        vi.useFakeTimers();
        renderWithToaster();

        act(() => screen.getByRole("button", CONFIRM_BUTTON).focus());
        await advanceTimers(6000);
        expect(screen.getByText(TIP_TITLE)).toBeInTheDocument();
    });

    it("closes the tip when the page unmounts", async () => {
        const { rerender } = renderWithToaster();
        expect(await screen.findByText(TIP_TITLE)).toBeInTheDocument();

        rerender(<Toaster>{null}</Toaster>);
        await waitFor(() => expect(screen.queryByText(TIP_TITLE)).not.toBeInTheDocument());
    });

    it("does not show the tip again once headphones are confirmed", async () => {
        const { unmount } = renderWithToaster();
        await userEvent.click(await screen.findByRole("button", CONFIRM_BUTTON));

        unmount();
        renderWithToaster();
        expect(screen.queryByText(TIP_TITLE)).not.toBeInTheDocument();
    });

    it("still works when storage is unavailable", async () => {
        const storageError = () => {
            throw new DOMException("Storage disabled", "SecurityError");
        };
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(storageError);
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(storageError);

        const { unmount } = renderWithToaster();
        await userEvent.click(await screen.findByRole("button", CONFIRM_BUTTON));
        await waitFor(() => expect(screen.queryByText(TIP_TITLE)).not.toBeInTheDocument());

        unmount();
        renderWithToaster();
        expect(await screen.findByText(TIP_TITLE)).toBeInTheDocument();
    });
});

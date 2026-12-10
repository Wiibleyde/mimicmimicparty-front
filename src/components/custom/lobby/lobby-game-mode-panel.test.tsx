import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LobbyGameModePanel from "./lobby-game-mode-panel";

const renderPanel = (onModeChange = vi.fn()) => {
    render(
        <LobbyGameModePanel
            mode="classic"
            onModeChange={onModeChange}
            rounds={3}
            onRoundsChange={vi.fn()}
        />,
    );
    return onModeChange;
};

describe("LobbyGameModePanel", () => {
    it("shows the selected mode and the modes that are not playable yet", () => {
        renderPanel();

        expect(screen.getByRole("button", { name: /Classique/ })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        for (const label of ["Son mystère", "Téléphone arabe", "Vote du public"]) {
            expect(screen.getByRole("button", { name: new RegExp(label) })).toBeDisabled();
        }
        expect(screen.getAllByText("Bientôt")).toHaveLength(3);
    });

    it("hands the clicked mode to the host's choice", () => {
        const onModeChange = renderPanel();

        fireEvent.click(screen.getByRole("button", { name: /Classique/ }));

        expect(onModeChange).toHaveBeenCalledWith("classic");
    });
});

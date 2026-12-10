import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useLobbyMode } from "@/hooks/lobby/use-lobby-mode";
import type { ClientMessage } from "@/lib/ws/protocol";
import LobbyGameModePanel from "./lobby-game-mode-panel";
import LobbyGameModeSummary from "./lobby-game-mode-summary";

const HostPanel = ({ send }: { send: (message: ClientMessage) => boolean }) => {
    const mode = useLobbyMode(send);
    return (
        <LobbyGameModePanel
            mode={mode.mode}
            onModeChange={mode.select}
            rounds={3}
            onRoundsChange={() => {}}
        />
    );
};

describe("LobbyGameModePanel", () => {
    it("sends the telephone mode to the room and shows it selected", async () => {
        const send = vi.fn().mockReturnValue(true);
        render(<HostPanel send={send} />);

        await userEvent.click(screen.getByRole("button", { name: /Téléphone arabe/ }));

        expect(send).toHaveBeenCalledWith({
            type: "update_settings",
            payload: { mode: "telephone" },
        });
        expect(
            screen.getByRole("button", { name: /Téléphone arabe/ }).getAttribute("aria-pressed"),
        ).toBe("true");
        expect(screen.getByRole("button", { name: /Classique/ }).getAttribute("aria-pressed")).toBe(
            "false",
        );
    });

    it("keeps the upcoming modes disabled", () => {
        render(<HostPanel send={() => true} />);

        expect(screen.getByRole("button", { name: /Chaos/ })).toBeDisabled();
        expect(screen.getByRole("button", { name: /Entraînement/ })).toBeDisabled();
    });
});

describe("LobbyGameModeSummary", () => {
    it("shows the guests the mode chosen by the host", () => {
        render(<LobbyGameModeSummary mode="telephone" hostLabel="l'hôte" />);

        expect(screen.getByText("Téléphone arabe")).toBeInTheDocument();
        expect(screen.getByText("3 à 8 joueurs")).toBeInTheDocument();
    });
});

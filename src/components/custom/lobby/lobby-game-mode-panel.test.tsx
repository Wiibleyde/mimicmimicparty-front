import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useLobbyMode } from "@/hooks/lobby/use-lobby-mode";
import type { ClientMessage } from "@/lib/ws/protocol";
import LobbyGameModePanel from "./lobby-game-mode-panel";

const HostPanel = ({ send }: { send: (message: ClientMessage) => boolean }) => {
    const mode = useLobbyMode(send);
    return (
        <LobbyGameModePanel
            mode={mode.mode}
            onModeChange={mode.select}
            rounds={3}
            onRoundsChange={() => {}}
            advance="auto"
            onAdvanceChange={() => {}}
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

    it("disables the modes that are not playable yet", () => {
        render(<HostPanel send={() => true} />);

        expect(screen.getByRole("button", { name: /Vote du public/ })).toBeDisabled();
        expect(screen.getByRole("button", { name: /Son mystère/ })).toBeEnabled();
        expect(screen.getAllByText("Bientôt")).toHaveLength(1);
    });
});

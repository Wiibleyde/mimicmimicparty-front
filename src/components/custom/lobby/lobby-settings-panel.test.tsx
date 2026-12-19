import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useLobbyWheel } from "@/hooks/lobby/use-lobby-wheel";
import type { ClientMessage } from "@/lib/ws/protocol";
import LobbySettingsPanel from "./lobby-settings-panel";

const HostPanel = ({
    send,
    mode = "classic" as const,
}: {
    send: (m: ClientMessage) => boolean;
    mode?: "classic" | "mystery";
}) => {
    const wheel = useLobbyWheel(send);
    return (
        <LobbySettingsPanel
            mode={mode}
            rounds={3}
            onRoundsChange={() => {}}
            wheel={wheel.enabled}
            onWheelChange={wheel.toggle}
            advance="auto"
            onAdvanceChange={() => {}}
        />
    );
};

describe("LobbySettingsPanel", () => {
    it("sends the wheel setting when the host flips the switch", async () => {
        const send = vi.fn().mockReturnValue(true);
        render(<HostPanel send={send} />);
        const wheel = screen.getByRole("switch", { name: "Roue des sabotages" });
        expect(wheel).not.toBeChecked();

        await userEvent.click(wheel);

        expect(send).toHaveBeenCalledWith({ type: "update_settings", payload: { wheel: true } });
        expect(wheel).toBeChecked();
    });

    it("keeps the wheel off when the message could not be sent", async () => {
        render(<HostPanel send={() => false} />);

        await userEvent.click(screen.getByRole("switch", { name: "Roue des sabotages" }));

        expect(screen.getByRole("switch", { name: "Roue des sabotages" })).not.toBeChecked();
    });

    it("turns the automatic chaining into the advance setting", async () => {
        const onAdvanceChange = vi.fn();
        render(
            <LobbySettingsPanel
                mode="classic"
                rounds={3}
                onRoundsChange={() => {}}
                wheel={false}
                onWheelChange={() => {}}
                advance="auto"
                onAdvanceChange={onAdvanceChange}
            />,
        );

        await userEvent.click(screen.getByRole("switch", { name: "Enchaînement automatique" }));

        expect(onAdvanceChange).toHaveBeenCalledWith("manual");
    });

    it("lets the host pick the number of rounds, except in a fixed-rounds mode", () => {
        const { rerender } = render(<HostPanel send={() => true} />);
        expect(screen.getByRole("button", { name: "Une manche de plus" })).toBeInTheDocument();

        rerender(<HostPanel send={() => true} mode="mystery" />);
        expect(
            screen.queryByRole("button", { name: "Une manche de plus" }),
        ).not.toBeInTheDocument();
        expect(screen.getByText("1 par joueur")).toBeInTheDocument();
    });

    it("locks every setting while the game starts", () => {
        render(
            <LobbySettingsPanel
                mode="classic"
                rounds={3}
                onRoundsChange={() => {}}
                wheel
                onWheelChange={() => {}}
                advance="auto"
                onAdvanceChange={() => {}}
                disabled
            />,
        );

        expect(screen.getByRole("switch", { name: "Roue des sabotages" })).toHaveAttribute(
            "aria-disabled",
            "true",
        );
        expect(screen.getByRole("button", { name: "Une manche de plus" })).toBeDisabled();
    });
});

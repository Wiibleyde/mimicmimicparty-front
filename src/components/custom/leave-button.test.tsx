import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LeaveRoomContext } from "@/hooks/lobby/leave-room-context";
import LeaveButton from "./leave-button";

vi.mock("@tanstack/react-router", () => ({
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const renderButton = () => {
    const leaveRoom = vi.fn();
    render(
        <LeaveRoomContext value={leaveRoom}>
            <LeaveButton />
        </LeaveRoomContext>,
    );
    return leaveRoom;
};

describe("LeaveButton", () => {
    it("leaves the room on a plain click", () => {
        const leaveRoom = renderButton();

        fireEvent.click(screen.getByRole("button", { name: "Quitter" }));

        expect(leaveRoom).toHaveBeenCalledOnce();
    });

    it.each(["metaKey", "ctrlKey", "shiftKey"] as const)("stays in the room on %s click", (key) => {
        const leaveRoom = renderButton();

        fireEvent.click(screen.getByRole("button", { name: "Quitter" }), { [key]: true });

        expect(leaveRoom).not.toHaveBeenCalled();
    });
});

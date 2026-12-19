import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PhaseRound } from "@/lib/ws/protocol";
import VoteControls from "./vote-controls";

const round = { id: "r1", index: 0, total: 2 } as PhaseRound;
const click = (name: string) => userEvent.click(screen.getByRole("button", { name }));

describe("VoteControls", () => {
    it("opens the vote for the chosen duration, or skips it", async () => {
        const send = vi.fn().mockReturnValue(true);
        const onNext = vi.fn();
        const props = { round, send, onNext, advancing: false };
        render(<VoteControls {...props} status="pending" />);

        await click("60 s");
        await click("Ouvrir le vote");
        await click("Passer sans vote");

        expect(send.mock.calls).toEqual([
            [{ type: "open_vote", payload: { roundId: "r1", duration: 60_000 } }],
        ]);
        expect(onNext).toHaveBeenCalledOnce();
    });

    it("closes an open vote, then goes to the next round", async () => {
        const send = vi.fn().mockReturnValue(true);
        const onNext = vi.fn();
        const props = { round, send, onNext, advancing: false };
        const { rerender } = render(<VoteControls {...props} status="open" />);
        await click("Clôturer le vote");
        rerender(<VoteControls {...props} status="closed" />);
        await click("Manche suivante");

        expect(send.mock.calls).toEqual([[{ type: "close_vote" }]]);
        expect(onNext).toHaveBeenCalledOnce();
        rerender(<VoteControls {...props} status="closed" advancing />);
        expect(screen.getByRole("button", { name: "Manche suivante" })).toBeDisabled();
    });
});

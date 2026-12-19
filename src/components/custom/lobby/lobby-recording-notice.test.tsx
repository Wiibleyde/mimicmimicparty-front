import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import LobbyRecordingNotice from "./lobby-recording-notice";

describe("LobbyRecordingNotice", () => {
    it("is a toggle that reports the player's choice", async () => {
        const onChange = vi.fn();
        render(<LobbyRecordingNotice keepTakes={false} onChange={onChange} />);

        await userEvent.click(
            screen.getByRole("switch", { name: "Garder mes meilleures imitations" }),
        );

        expect(onChange.mock.calls[0]?.[0]).toBe(true);
    });

    it("reflects the current choice and explains what happens to the recordings", () => {
        render(<LobbyRecordingNotice keepTakes onChange={() => {}} />);

        expect(
            screen.getByRole("switch", { name: "Garder mes meilleures imitations" }),
        ).toBeChecked();
        expect(screen.getByText(/signalée est conservée pour la modération/)).toBeInTheDocument();
    });
});

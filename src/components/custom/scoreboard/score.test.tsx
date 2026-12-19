import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Score from "./score";

describe("Score", () => {
    it("rend un joueur sélectionnable cliquable, et un non sélectionnable comme avant", () => {
        const onSelectPlayer = vi.fn();
        render(
            <Score
                onSelectPlayer={onSelectPlayer}
                players={[
                    { name: "Alice", score: 10, playerId: "a", selectable: true },
                    { name: "Bob", score: 0, playerId: "b", selectable: false },
                ]}
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: /Alice/ }));
        expect(onSelectPlayer).toHaveBeenCalledWith("a");
        expect(screen.getByText("Bob").closest("button")).not.toBeInTheDocument();
    });

    it("ne rend aucun joueur cliquable pour un invité sans onSelectPlayer", () => {
        render(<Score players={[{ name: "Alice", score: 10, playerId: "a", selectable: true }]} />);
        expect(screen.getByText("Alice").closest("button")).not.toBeInTheDocument();
    });

    it("nomme l'action dans le libellé accessible du joueur cliquable", () => {
        render(
            <Score
                onSelectPlayer={vi.fn()}
                players={[{ name: "Alice", score: 10, playerId: "a", selectable: true }]}
            />,
        );
        expect(
            screen.getByRole("button", { name: "Réécouter la prise de Alice" }),
        ).toBeInTheDocument();
    });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { modeStartBlocker } from "@/lib/lobby/game-modes";
import LobbyHostControls from "./lobby-host-controls";

const defaults = { notReadyNames: [], starting: false, startError: null, onStart: () => {} };

describe("LobbyHostControls", () => {
    it("tells the host who is still missing", () => {
        render(
            <LobbyHostControls
                {...defaults}
                otherPlayersCount={2}
                notReadyNames={["Bob"]}
                modeBlocker={null}
            />,
        );

        expect(screen.getByRole("button", { name: "Lancer la partie" })).toBeDisabled();
        expect(screen.getByRole("status")).toHaveTextContent("On attend Bob.");
    });

    it("refuses to start the telephone with fewer than 3 players and says why", () => {
        render(
            <LobbyHostControls
                {...defaults}
                otherPlayersCount={1}
                modeBlocker={modeStartBlocker("telephone", 2)}
            />,
        );

        expect(screen.getByRole("button", { name: "Lancer la partie" })).toBeDisabled();
        expect(screen.getByRole("status")).toHaveTextContent(
            "Il faut au moins 3 joueurs pour le mode Téléphone sans fil.",
        );
    });

    it("starts the telephone from 3 players", () => {
        render(
            <LobbyHostControls
                {...defaults}
                otherPlayersCount={2}
                modeBlocker={modeStartBlocker("telephone", 3)}
            />,
        );

        expect(screen.getByRole("button", { name: "Lancer la partie" })).toBeEnabled();
    });
});

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RoundStandings from "./round-standings";

const ranks = () =>
    within(screen.getByRole("list", { name: "Classement" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent);

describe("RoundStandings", () => {
    it("sorts the players by score, best first", () => {
        render(
            <RoundStandings
                players={[
                    { name: "Bob", score: 10 },
                    { name: "Alice", score: 30 },
                    { name: "Chloé", score: 20 },
                ]}
            />,
        );

        expect(ranks().map((text) => text?.slice(0, 1))).toEqual(["1", "2", "3"]);
        expect(ranks()[0]).toContain("Alice");
        expect(ranks()[2]).toContain("Bob");
    });

    it("gives tied players the same rank and skips the next one", () => {
        render(
            <RoundStandings
                players={[
                    { name: "Alice", score: 30 },
                    { name: "Bob", score: 30 },
                    { name: "Chloé", score: 10 },
                ]}
            />,
        );

        expect(ranks().map((text) => text?.slice(0, 1))).toEqual(["1", "1", "3"]);
    });

    it("does not mutate the players it receives", () => {
        const players = [
            { name: "Bob", score: 10 },
            { name: "Alice", score: 30 },
        ];
        render(<RoundStandings players={players} />);

        expect(players.map(({ name }) => name)).toEqual(["Bob", "Alice"]);
    });
});

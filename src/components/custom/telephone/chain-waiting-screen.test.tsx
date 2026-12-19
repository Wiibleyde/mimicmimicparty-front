import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { chainSteps } from "@/lib/telephone/chain-steps";
import { chainLink } from "@/test/chain-links";
import ChainWaitingScreen from "./chain-waiting-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const NAMES: Record<string, string> = { a: "Alice", b: "Bob", c: "Chloé" };
const steps = chainSteps(
    {
        activePlayerId: "b",
        sourceUrl: "/rooms/12345/rounds/r1/takes/a.mp3",
        links: [
            chainLink("a", { status: "done" }),
            chainLink("b", { status: "active", sourcePlayerId: "a" }),
            chainLink("c"),
        ],
    },
    "c",
    (id) => NAMES[id] ?? "Un joueur",
);

describe("ChainWaitingScreen", () => {
    it("shows what the active player does, the countdown and the chain in order", () => {
        render(
            <ChainWaitingScreen
                roundNumber={1}
                roundTotal={3}
                players={[]}
                headline="Bob écoute la prise de Alice…"
                hint="C'est bientôt ton tour."
                secondsLeft={7}
                steps={steps}
            />,
        );

        expect(screen.getByRole("status")).toHaveTextContent("Bob écoute la prise de Alice…");
        expect(screen.getByText("7 s")).toBeInTheDocument();
        const links = within(screen.getByRole("list", { name: "La chaîne" })).getAllByRole(
            "listitem",
        );
        expect(links.map((link) => link.textContent)).toEqual([
            expect.stringContaining("Alice"),
            expect.stringContaining("Bob"),
            expect.stringContaining("Chloé (toi)"),
        ]);
        expect(links[1]).toHaveAttribute("aria-current", "step");
        expect(links[1]).toHaveTextContent("En cours");
        expect(links[0]).toHaveTextContent("Prise envoyée");
        expect(links[2]).toHaveTextContent("En attente");
    });
});

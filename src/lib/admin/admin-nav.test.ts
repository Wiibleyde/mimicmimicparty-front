import { describe, expect, it } from "vitest";
import { adminNavItems } from "./admin-nav";

describe("adminNavItems", () => {
    it("réserve les sons et les packs aux administrateurs", () => {
        expect(adminNavItems("ADMIN").map((item) => item.label)).toEqual(
            expect.arrayContaining(["Sons", "Packs", "Propositions", "Signalements"]),
        );
        expect(adminNavItems("MODERATOR").map((item) => item.label)).toEqual([
            "Tableau de bord",
            "Propositions",
            "Signalements",
        ]);
    });
});

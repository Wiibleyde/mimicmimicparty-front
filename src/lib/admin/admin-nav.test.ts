import { describe, expect, it } from "vitest";
import { adminNavItems } from "./admin-nav";

describe("adminNavItems", () => {
    it("réserve les sons aux administrateurs", () => {
        expect(adminNavItems("ADMIN").map((item) => item.label)).toContain("Sons");
        expect(adminNavItems("MODERATOR").map((item) => item.label)).toEqual([
            "Tableau de bord",
            "Propositions",
        ]);
    });
});

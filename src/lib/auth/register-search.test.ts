import { describe, expect, it } from "vitest";
import { parseRegisterSearchPseudo } from "./register-search";

describe("parseRegisterSearchPseudo", () => {
    it("keeps a trimmed non-empty string", () => {
        expect(parseRegisterSearchPseudo("  Alice ")).toBe("Alice");
    });

    it("drops blank and non-string values", () => {
        expect(parseRegisterSearchPseudo("   ")).toBeUndefined();
        expect(parseRegisterSearchPseudo(42)).toBeUndefined();
        expect(parseRegisterSearchPseudo(undefined)).toBeUndefined();
    });
});

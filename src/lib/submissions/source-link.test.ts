import { describe, expect, it } from "vitest";
import { sourceHref } from "@/lib/submissions/source-link";

describe("sourceHref", () => {
    it("garde un lien https", () => {
        expect(sourceHref("https://youtu.be/abc")).toBe("https://youtu.be/abc");
    });

    it.each(["http://youtu.be/abc", "javascript:alert(1)", "ma chaîne", "youtube.com/x"])(
        "ne rend pas %s cliquable",
        (source) => {
            expect(sourceHref(source)).toBeNull();
        },
    );
});

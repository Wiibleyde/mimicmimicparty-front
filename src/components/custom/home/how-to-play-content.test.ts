import { describe, expect, it } from "vitest";
import { STEPS } from "@/components/custom/home/how-to-play-content";

describe("how to play content", () => {
    it("does not claim the voice stays in the browser", () => {
        const text = STEPS.map((step) => `${step.description} ${step.descriptionMobile}`).join(" ");
        expect(text).not.toMatch(/navigateur/);
    });

    it("presents the wheel as optional and never mentions an AI", () => {
        const text = STEPS.map((step) => `${step.description} ${step.descriptionMobile}`).join(" ");
        expect(text).toMatch(/En option/);
        expect(text).not.toMatch(/\bIA\b/);
    });
});

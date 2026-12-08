import { describe, expect, it } from "vitest";
import { LabApiError } from "@/lib/api/lab";
import { apiErrorMessage } from "./api-error-message";

describe("apiErrorMessage", () => {
    it("explains a refused key", () => {
        expect(apiErrorMessage(new LabApiError("UNAUTHORIZED", "nope"))).toBe("Clé admin refusée.");
    });

    it("explains a back without admin key", () => {
        expect(apiErrorMessage(new LabApiError("NOT_FOUND", "nope"))).toBe(
            "ADMIN_API_KEY n'est pas configurée sur le back.",
        );
    });

    it("keeps the message of other API errors", () => {
        expect(apiErrorMessage(new LabApiError("HTTP_500", "Boom"))).toBe("Boom");
    });

    it("falls back on a generic message for unknown errors", () => {
        expect(apiErrorMessage(new Error("x"))).toBe("Une erreur inattendue est survenue.");
    });
});

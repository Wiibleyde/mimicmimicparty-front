import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FormErrorBanner from "@/components/custom/form-error-banner";

describe("FormErrorBanner", () => {
    it("is announced to screen readers", () => {
        render(<FormErrorBanner title="Erreur" description="Détail" />);
        expect(screen.getByRole("alert")).toHaveTextContent("Détail");
    });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MicTestField from "./mic-test-field";

vi.mock("@/components/custom/room-entry/mic-test", () => ({ default: () => <div /> }));

describe("MicTestField", () => {
    it("asks to test the mic before the action", () => {
        render(<MicTestField onStatusChange={vi.fn()} micTested={false} action="créer la salle" />);

        expect(screen.getByText("Teste ton micro pour créer la salle.")).toBeInTheDocument();
        expect(screen.queryByText(/casque/)).not.toBeInTheDocument();
    });

    it("suggests a headset inline once the mic works", () => {
        render(<MicTestField onStatusChange={vi.fn()} micTested action="créer la salle" />);

        expect(screen.getByText(/Joue avec un casque/)).toBeInTheDocument();
        expect(screen.queryByText(/Teste ton micro pour/)).not.toBeInTheDocument();
    });
});

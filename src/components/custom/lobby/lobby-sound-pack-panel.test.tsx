import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PublicPack } from "@/lib/api/packs";
import LobbySoundPackPanel from "./lobby-sound-pack-panel";

const PACKS: PublicPack[] = [
    { id: "a", name: "Animaux", accessType: "FREE", soundCount: 12 },
    { id: "b", name: "Premium", accessType: "SHOP", soundCount: 5 },
];

const renderPanel = (props: Partial<Parameters<typeof LobbySoundPackPanel>[0]> = {}) => {
    const onToggle = vi.fn();
    render(
        <LobbySoundPackPanel
            packs={PACKS}
            selectedIds={["a"]}
            loading={false}
            failed={false}
            onToggle={onToggle}
            {...props}
        />,
    );
    return onToggle;
};

describe("LobbySoundPackPanel", () => {
    it("shows the sound count and the selection", () => {
        renderPanel();

        expect(screen.getByText("12 sons")).toBeInTheDocument();
        expect(screen.getByText("1 pack sélectionné")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Animaux/ })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("toggles a playable pack", () => {
        const onToggle = renderPanel();

        fireEvent.click(screen.getByRole("button", { name: /Animaux/ }));

        expect(onToggle).toHaveBeenCalledWith("a");
    });

    it("locks shop packs", () => {
        renderPanel();

        expect(screen.getByRole("button", { name: /Premium/ })).toBeDisabled();
        expect(screen.getByText("Payant")).toBeInTheDocument();
    });

    it("falls back to the catalogue when no pack is playable", () => {
        renderPanel({ packs: [PACKS[1]], selectedIds: [] });

        expect(screen.getByText(/Aucun pack jouable/)).toBeInTheDocument();
    });

    it("tells the host the whole catalogue is used when packs fail to load", () => {
        renderPanel({ packs: [], failed: true });

        expect(screen.getByText(/tout le catalogue/)).toBeInTheDocument();
    });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PublicPack } from "@/lib/api/packs";
import { publicPack } from "@/test/public-pack";
import LobbySoundPackPanel from "./lobby-sound-pack-panel";

const PACKS: PublicPack[] = [
    publicPack("a", { name: "Animaux", soundCount: 12, coverUrl: "/pack-covers/a.webp" }),
    publicPack("b", { name: "Premium", accessType: "SHOP", soundCount: 5 }),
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
        expect(screen.getByRole("button", { name: "Animaux" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("shows the cover and offers a preview", () => {
        renderPanel();

        expect(
            screen.getByRole("button", { name: "Écouter l'aperçu de Animaux" }),
        ).toBeInTheDocument();
        expect(document.querySelector("img")).toHaveAttribute(
            "src",
            expect.stringContaining("/pack-covers/a.webp"),
        );
    });

    it("shows the initial when a pack has no cover", () => {
        renderPanel();

        expect(screen.getByText("P")).toBeInTheDocument();
    });

    it("explains that no selection means the whole catalogue", () => {
        renderPanel({ selectedIds: [] });

        expect(screen.getByText(/Aucun pack coché/)).toBeInTheDocument();
    });

    it("toggles a playable pack", () => {
        const onToggle = renderPanel();

        fireEvent.click(screen.getByRole("button", { name: "Animaux" }));

        expect(onToggle).toHaveBeenCalledWith("a");
    });

    it("locks shop packs", () => {
        renderPanel();

        expect(screen.getByRole("button", { name: "Premium" })).toBeDisabled();
        expect(screen.getByText("Payant")).toBeInTheDocument();
    });

    it("lets the host drop a pack emptied after being chosen", () => {
        const onToggle = renderPanel({ packs: [publicPack("a", { soundCount: 0 })] });

        fireEvent.click(screen.getByRole("button", { name: "a" }));

        expect(onToggle).toHaveBeenCalledWith("a");
    });

    it("lets the host drop a pack their account cannot reach", () => {
        const onToggle = renderPanel({ selectedIds: ["a", "gone"] });

        fireEvent.click(screen.getByRole("button", { name: "Retirer le pack inaccessible" }));

        expect(onToggle).toHaveBeenCalledWith("gone");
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

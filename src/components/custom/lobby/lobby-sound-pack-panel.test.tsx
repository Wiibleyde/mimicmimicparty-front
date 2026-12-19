import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { LobbyPack } from "@/lib/lobby/pack-selection";
import { publicPack } from "@/test/public-pack";
import LobbySoundPackPanel from "./lobby-sound-pack-panel";

const PACKS: LobbyPack[] = [
    publicPack("a", { name: "Animaux", soundCount: 12, coverUrl: "/pack-covers/a.webp" }),
    publicPack("b", { name: "Premium", accessType: "SHOP", soundCount: 5 }),
];

const renderPanel = (props: Partial<Parameters<typeof LobbySoundPackPanel>[0]> = {}) => {
    const onToggle = vi.fn();
    const onClear = vi.fn();
    render(
        <LobbySoundPackPanel
            packs={PACKS}
            selectedIds={["a"]}
            loading={false}
            failed={false}
            onToggle={onToggle}
            onClear={onClear}
            {...props}
        />,
    );
    return Object.assign(onToggle, { onClear });
};

describe("LobbySoundPackPanel", () => {
    it("shows the sound count and the selection", () => {
        renderPanel();

        expect(screen.getByText("12 sons")).toBeInTheDocument();
        expect(screen.getByText("1 pack au choix")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Animaux" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("shows the cover and offers a preview", () => {
        renderPanel({ selectedIds: [] });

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

    it("presents the whole catalogue as selected when no pack is chosen", () => {
        renderPanel({ selectedIds: [] });

        expect(screen.getByRole("button", { name: /Tous les sons/ })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("goes back to the whole catalogue from the tile", () => {
        const onToggle = renderPanel();
        const tile = screen.getByRole("button", { name: /Tous les sons/ });
        expect(tile).toHaveAttribute("aria-pressed", "false");

        fireEvent.click(tile);

        expect(onToggle.onClear).toHaveBeenCalledOnce();
    });

    it("toggles a playable pack", () => {
        const onToggle = renderPanel();

        fireEvent.click(screen.getByRole("button", { name: "Animaux" }));

        expect(onToggle).toHaveBeenCalledWith("a");
    });

    it("locks shop packs", () => {
        renderPanel();

        expect(screen.getByRole("button", { name: "Premium" })).toBeDisabled();
        expect(
            screen.getByRole("link", { name: "Obtenir Premium dans la boutique (nouvel onglet)" }),
        ).toHaveAttribute("href", "/shop");
    });

    it("lets the host pick a shop pack their account obtained", () => {
        const onToggle = renderPanel({
            packs: [publicPack("b", { name: "Premium", accessType: "SHOP", owned: true })],
        });

        fireEvent.click(screen.getByRole("button", { name: "Premium" }));

        expect(onToggle).toHaveBeenCalledWith("b");
        expect(screen.queryByRole("link")).toBeNull();
    });

    it("lets the host drop a pack emptied after being chosen", () => {
        const onToggle = renderPanel({ packs: [publicPack("a", { soundCount: 0 })] });

        fireEvent.click(screen.getByRole("button", { name: "a" }));

        expect(onToggle).toHaveBeenCalledWith("a");
    });

    it("lets the host drop a pack their account cannot reach", () => {
        const onToggle = renderPanel({ selectedIds: ["a", "gone"] });

        fireEvent.click(screen.getByRole("button", { name: "Retirer ce pack de la sélection" }));

        expect(onToggle).toHaveBeenCalledWith("gone");
    });

    it("does not blame the account when the packs could not be loaded", () => {
        renderPanel({ packs: [], selectedIds: ["mine"], failed: true, personalFailed: true });

        expect(screen.getByText(/n'a pas pu être chargé/)).toBeInTheDocument();
        expect(screen.queryByText(/pas accessible avec ton compte/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Aucun pack pour l'instant/)).not.toBeInTheDocument();
    });

    it("falls back to the catalogue when no pack is playable", () => {
        renderPanel({ packs: [PACKS[1]], selectedIds: [] });

        expect(screen.getByText(/Aucun pack pour l'instant/)).toBeInTheDocument();
    });

    it("keeps the whole catalogue selected when packs fail to load", () => {
        renderPanel({ packs: [], selectedIds: [], failed: true });

        expect(screen.getByText("Impossible de charger les packs.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Tous les sons/ })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });
});

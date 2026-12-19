import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { publicPack } from "@/test/public-pack";
import LobbySoundPackSummary from "./lobby-sound-pack-summary";

const PACKS = [publicPack("a", { name: "Animaux" }), publicPack("b", { name: "Voix" })];

describe("LobbySoundPackSummary", () => {
    it("lists the packs chosen by the host", () => {
        render(<LobbySoundPackSummary packs={PACKS} selectedIds={["b"]} />);

        expect(screen.getByText("Voix")).toBeInTheDocument();
        expect(screen.queryByText("Animaux")).not.toBeInTheDocument();
    });

    it("tells a guest about a personal pack of the host", () => {
        render(<LobbySoundPackSummary packs={PACKS} selectedIds={["b", "private"]} />);

        expect(screen.getByText("Voix")).toBeInTheDocument();
        expect(screen.getByText("1 pack de l'hôte")).toBeInTheDocument();
        expect(screen.queryByText("Tout le catalogue")).not.toBeInTheDocument();
    });

    it("shows the whole catalogue without a selection", () => {
        render(<LobbySoundPackSummary packs={PACKS} selectedIds={[]} />);

        expect(screen.getByText("Tout le catalogue")).toBeInTheDocument();
    });
});

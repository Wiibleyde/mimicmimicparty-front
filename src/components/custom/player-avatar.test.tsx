import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PlayerAvatar from "./player-avatar";

describe("PlayerAvatar", () => {
    it("shows the initial without a photo", () => {
        render(<PlayerAvatar nickname="alice" color="chart-1" avatarUrl={null} />);
        expect(screen.getByText("A")).toBeInTheDocument();
    });

    it("keeps the initial while the photo has not loaded", () => {
        const { container } = render(
            <PlayerAvatar nickname="alice" color="chart-1" avatarUrl="/avatars/a.webp" />,
        );
        expect(screen.getByText("A")).toBeInTheDocument();
        expect(container.querySelector("img")).toBeNull();
    });
});

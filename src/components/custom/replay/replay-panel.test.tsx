import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useReplayPlayback } from "@/hooks/replay/use-replay-playback";
import type { RoomState } from "@/lib/lobby/room-state";
import type { ReplayTake } from "@/lib/ws/protocol";
import { replayTake } from "@/test/fake-replay";
import ReplayPanel from "./replay-panel";

vi.mock("@/hooks/replay/use-replay-playback", () => ({ useReplayPlayback: vi.fn() }));
vi.mock("@/hooks/audio/use-reference-pitch", () => ({ useReferencePitch: () => null }));

const PLAYBACK = {
    status: "loaded",
    playing: false,
    positionMs: 0,
    originalMs: 2_000,
    takeMs: 3_000,
    durationMs: 5_000,
} as const;

const roomState: RoomState = {
    hostId: "p1",
    players: ["Alice", "Bob"].map((nickname, i) => ({
        id: `p${i + 1}`,
        nickname,
        color: "chart-1",
        userId: null,
        avatarUrl: null,
        lobbyReady: true,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    })),
};
const takes = [replayTake("p2"), replayTake("p1", 1), replayTake("gone", 2)];

function setup({ isHost = true, selfId = "p1", list = takes as ReplayTake[] } = {}) {
    const replay = {
        takes: list,
        state: null,
        keepTakes: false,
        changeKeepTakes: vi.fn(),
        control: vi.fn(),
        applyTakes: vi.fn(),
        applyState: vi.fn(),
        reset: vi.fn(),
    };
    render(
        <ReplayPanel
            replay={replay}
            roomState={roomState}
            selfId={selfId}
            isHost={isHost}
            serverNow={() => 0}
        />,
    );
    return replay;
}

describe("ReplayPanel", () => {
    beforeEach(() => vi.mocked(useReplayPlayback).mockReturnValue(PLAYBACK));

    it("lists the kept takes of the players still in the room", () => {
        setup();
        expect(screen.getByRole("button", { name: /M1.*Bob.*80/ })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
    });

    it("shows nothing without any kept take", () => {
        setup({ list: [] });
        expect(screen.queryByText("Meilleures imitations")).not.toBeInTheDocument();
    });

    it("plays, then moves on to the next take", async () => {
        const { control } = setup();
        await userEvent.click(screen.getByRole("button", { name: "Lecture" }));
        expect(control).toHaveBeenLastCalledWith(
            { take: takes[0], positionMs: 0, playing: true },
            false,
        );
        await userEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(control).toHaveBeenLastCalledWith(
            { take: takes[1], positionMs: 0, playing: false },
            false,
        );
    });

    it("pauses at the current position", async () => {
        vi.mocked(useReplayPlayback).mockReturnValue({
            ...PLAYBACK,
            playing: true,
            positionMs: 2_400,
        });
        const { control } = setup();
        expect(screen.getByRole("status")).toHaveTextContent("Imitation de Bob");
        await userEvent.click(screen.getByRole("button", { name: "Pause" }));
        expect(control).toHaveBeenLastCalledWith(
            { take: takes[0], positionMs: 2_400, playing: false },
            false,
        );
    });

    it("lets only the host play for the whole room", async () => {
        const { control } = setup();
        await userEvent.click(screen.getByRole("checkbox", { name: "Lire pour toute la salle" }));
        await userEvent.click(screen.getByRole("button", { name: "Lecture" }));
        expect(control).toHaveBeenLastCalledWith(expect.anything(), true);
    });

    it("says clearly that nothing was kept when nobody agreed", () => {
        setup({ list: [] });
        expect(screen.getByText(/Aucune imitation gardée/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Lecture" })).not.toBeInTheDocument();
    });

    it("hides the room option from guests and lets them delete their own takes", async () => {
        const { changeKeepTakes } = setup({ isHost: false, selfId: "p2" });
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Supprimer mes imitations" }));
        expect(changeKeepTakes).toHaveBeenCalledWith(false);
    });
});

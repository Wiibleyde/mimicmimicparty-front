import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RoomAdmission } from "@/lib/api/rooms";
import { getLobbySession } from "@/lib/lobby/session";
import { useEnterLobby } from "./use-enter-lobby";

const navigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
    useNavigate: () => navigate,
}));

const admission: RoomAdmission = {
    code: "12345",
    playerId: "p2",
    hostId: "p1",
    players: [],
    token: "token-1",
    sessionToken: "session-1",
};

describe("useEnterLobby", () => {
    beforeEach(() => {
        sessionStorage.clear();
        navigate.mockClear();
    });

    it("stores the lobby session and opens the lobby of the room", () => {
        const { result } = renderHook(() => useEnterLobby());

        result.current(admission, { pseudo: "Alice", color: "chart-2" });

        expect(getLobbySession("12345")).toEqual({
            pseudo: "Alice",
            color: "chart-2",
            token: "token-1",
            sessionToken: "session-1",
            playerId: "p2",
            hostId: "p1",
        });
        expect(navigate).toHaveBeenCalledWith({
            to: "/lobby/$roomCode",
            params: { roomCode: "12345" },
        });
    });
});

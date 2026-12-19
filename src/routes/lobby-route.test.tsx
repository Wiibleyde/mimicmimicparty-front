import { afterEach, expect, it } from "vitest";
import { storeLobbySession } from "@/lib/lobby/session";
import { Route } from "./lobby.$roomCode";

afterEach(() => sessionStorage.clear());

const beforeLoad = (roomCode: string) =>
    (Route.options.beforeLoad as (context: { params: { roomCode: string } }) => void)({
        params: { roomCode },
    });

it("sends a visitor without session to the join page with the code filled in", () => {
    expect.assertions(1);
    try {
        beforeLoad("12345");
    } catch (thrown) {
        expect(thrown).toMatchObject({
            options: { to: "/join", search: { code: "12345" } },
        });
    }
});

it("lets a player with a session in", () => {
    storeLobbySession("12345", {
        pseudo: "Alice",
        color: "chart-1",
        token: "t",
        sessionToken: "s",
        playerId: "p1",
        hostId: "p1",
    });

    expect(() => beforeLoad("12345")).not.toThrow();
});

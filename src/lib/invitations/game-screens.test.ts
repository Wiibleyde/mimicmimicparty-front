import { describe, expect, it } from "vitest";
import { isGameScreen } from "./game-screens";

describe("isGameScreen", () => {
    it.each(["/lobby/123456", "/take", "/watch/12345", "/overlay/12345"])("detects %s", (path) => {
        expect(isGameScreen(path)).toBe(true);
    });

    it.each(["/", "/friends", "/join", "/gamelist", "/game", "/result", "/spectate"])(
        "ignores %s",
        (path) => {
            expect(isGameScreen(path)).toBe(false);
        },
    );
});

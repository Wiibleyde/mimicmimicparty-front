export const ROOM_CODE = "12345";

export const admission = (overrides: { playerId?: string } = {}) => ({
    code: ROOM_CODE,
    playerId: overrides.playerId ?? "p1",
    hostId: "p1",
    players: [{ id: "p1", nickname: "Alice" }],
    token: "token-1",
});

export const roomError = (code: string, message: string) => ({ error: { code, message } });

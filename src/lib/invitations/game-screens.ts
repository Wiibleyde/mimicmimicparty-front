const GAME_SCREEN_PREFIXES = [
    "/lobby",
    "/game",
    "/take",
    "/result",
    "/spectate",
    "/watch",
    "/overlay",
];

export const isGameScreen = (pathname: string): boolean =>
    GAME_SCREEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

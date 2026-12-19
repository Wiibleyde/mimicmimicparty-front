const GAME_SCREEN_PREFIXES = ["/lobby", "/take", "/watch", "/overlay"];

export const isGameScreen = (pathname: string): boolean =>
    GAME_SCREEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

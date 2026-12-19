import type { RoomPlayer } from "@/lib/ws/protocol";

type PlayerBadge = { label: string; className: string };

type PlayerBadgeInput = {
    connected: boolean;
    isHost: boolean;
    isSelf: boolean;
    isReady: boolean;
};

export const PLAYER_BADGES = {
    disconnected: { label: "Déconnecté·e", className: "bg-background text-muted-foreground" },
    host: { label: "Hôte", className: "bg-chart-2 text-main-foreground" },
    ready: { label: "Prêt·e", className: "bg-chart-4 text-main-foreground" },
    self: { label: "Toi", className: "bg-background text-foreground" },
    notReady: { label: "Pas encore prêt·e", className: "bg-background text-muted-foreground" },
} satisfies Record<string, PlayerBadge>;

export function getPlayerBadge({ connected, isHost, isSelf, isReady }: PlayerBadgeInput) {
    if (!connected) return PLAYER_BADGES.disconnected;
    if (isHost) return PLAYER_BADGES.host;
    if (isSelf) return isReady ? PLAYER_BADGES.ready : PLAYER_BADGES.self;
    return isReady ? PLAYER_BADGES.ready : PLAYER_BADGES.notReady;
}

export function blockingPlayerNames(players: RoomPlayer[], hostId: string): string[] {
    return players
        .filter((player) => player.id !== hostId && (!player.connected || !player.lobbyReady))
        .map((player) => player.nickname);
}

export function playerConnectionToastTitle(
    type: "player_disconnected" | "player_reconnected",
    playerId: string,
    players: RoomPlayer[],
    selfId: string | undefined,
): string | null {
    if (playerId === selfId) return null;
    const player = players.find((candidate) => candidate.id === playerId);
    if (!player) return null;
    return type === "player_disconnected"
        ? `${player.nickname} a perdu la connexion`
        : `${player.nickname} est de retour`;
}

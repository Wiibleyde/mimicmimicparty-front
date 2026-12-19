import type { PlayerColorId } from "@/lib/player-colors";
import { getPlayerBadge, PLAYER_BADGES } from "./player-status";
import type { RoomState } from "./room-state";

export type LobbyPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    avatarUrl?: string | null;
    isSelf: boolean;
    badge?: { label: string; className: string };
};

type WaitingRoomInput = {
    roomState: RoomState | null;
    selfId: string;
    nickname: string;
    color: PlayerColorId;
    ready: boolean;
    isHost: boolean;
    hostId: string | undefined;
};

export function waitingRoomPlayers({
    roomState,
    selfId,
    nickname,
    color,
    ready,
    isHost,
    hostId,
}: WaitingRoomInput): LobbyPlayer[] {
    if (roomState) {
        return roomState.players.map((player) => {
            const isSelf = player.id === selfId;
            const isPlayerHost = player.id === roomState.hostId;
            return {
                id: player.id,
                nickname: player.nickname,
                color: player.color,
                avatarUrl: player.avatarUrl,
                isSelf,
                badge: getPlayerBadge({
                    connected: player.connected,
                    isHost: isPlayerHost,
                    isReady: isSelf ? ready : player.lobbyReady,
                }),
            };
        });
    }
    if (isHost) {
        return [{ id: selfId, nickname, color, isSelf: true, badge: PLAYER_BADGES.host }];
    }
    return [
        {
            id: hostId ?? "host",
            nickname: "L'hôte",
            color: "chart-1",
            isSelf: false,
            badge: PLAYER_BADGES.host,
        },
        {
            id: selfId,
            nickname,
            color,
            isSelf: true,
            badge: ready ? PLAYER_BADGES.ready : PLAYER_BADGES.notReady,
        },
    ];
}

const nameList = new Intl.ListFormat("fr", { type: "conjunction" });

export function hostStartHint(otherPlayersCount: number, notReadyNames: string[]): string {
    if (otherPlayersCount === 0) return "Il faut au moins 2 joueurs. Envoie le lien à tes amis !";
    if (notReadyNames.length > 0) return `On attend ${nameList.format(notReadyNames)}.`;
    return "Tout le monde est prêt !";
}

import type { PlayerColorId } from "@/components/custom/color-picker";
import { getPlayerBadge } from "./player-status";
import type { RoomState } from "./room-state";

export type LobbyPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    subline: string;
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

const HOST_BADGE = { label: "Hôte", className: "bg-chart-2 text-main-foreground" };
const SELF_BADGE = { label: "Toi", className: "bg-background text-foreground" };
const READY_BADGE = { label: "Prêt·e", className: "bg-chart-4 text-main-foreground" };

const sublineOf = (isHost: boolean, isSelf: boolean) => {
    if (isHost) return isSelf ? "Toi · hôte" : "Hôte";
    return isSelf ? "Toi" : "";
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
                subline: sublineOf(isPlayerHost, isSelf),
                badge: getPlayerBadge({
                    connected: player.connected,
                    isHost: isPlayerHost,
                    isSelf,
                    isReady: isSelf ? ready : player.lobbyReady,
                }),
            };
        });
    }
    if (isHost) {
        return [{ id: selfId, nickname, color, subline: "Toi · hôte", badge: HOST_BADGE }];
    }
    return [
        {
            id: hostId ?? "host",
            nickname: "L'hôte",
            color: "chart-1",
            subline: "Hôte",
            badge: HOST_BADGE,
        },
        {
            id: selfId,
            nickname,
            color,
            subline: "Toi",
            badge: ready ? READY_BADGE : SELF_BADGE,
        },
    ];
}

const plural = (count: number, singular: string) => `${singular}${count > 1 ? "s" : ""}`;

const nameList = new Intl.ListFormat("fr", { type: "conjunction" });

export function hostStartHint(otherPlayersCount: number, notReadyNames: string[]): string {
    if (otherPlayersCount === 0) {
        return "Impossible de lancer : il faut au moins 2 joueurs. Partage le code de la salle pour inviter tes amis.";
    }
    if (notReadyNames.length > 0) {
        const waitingOn =
            notReadyNames.length > 1 ? "ne sont pas encore prêt·es" : "n'est pas encore prêt·e";
        return `Impossible de lancer : ${nameList.format(notReadyNames)} ${waitingOn}.`;
    }
    return `${otherPlayersCount} ${plural(otherPlayersCount, "autre")} ${plural(otherPlayersCount, "joueur")} dans la salle, tout le monde est prêt.`;
}

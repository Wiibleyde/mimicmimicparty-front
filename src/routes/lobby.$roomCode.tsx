import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { PlayerColorId } from "@/components/custom/color-picker";
import LobbyGameModePanel from "@/components/custom/lobby-game-mode-panel";
import LobbyGameModeSummary from "@/components/custom/lobby-game-mode-summary";
import LobbyInvitePanel from "@/components/custom/lobby-invite-panel";
import LobbyPlayersPanel, { type LobbyPlayer } from "@/components/custom/lobby-players-panel";
import LobbySoundPackPanel from "@/components/custom/lobby-sound-pack-panel";
import LobbySoundPackSummary from "@/components/custom/lobby-sound-pack-summary";
import PageLayout from "@/components/custom/pagelayout";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { useWebSocket } from "@/hooks/useWebSocket";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";
import type { RoomPlayer } from "@/lib/ws/protocol";

type LobbySearch = {
    pseudo?: string;
    color?: PlayerColorId;
    token?: string;
    playerId?: string;
    hostId?: string;
};

type RoomState = {
    hostId: string;
    players: RoomPlayer[];
};

const asString = (value: unknown): string | undefined =>
    typeof value === "string" ? value : undefined;

const PLAYER_COLOR_IDS: PlayerColorId[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];

const asColor = (value: unknown): PlayerColorId | undefined =>
    typeof value === "string" && (PLAYER_COLOR_IDS as string[]).includes(value)
        ? (value as PlayerColorId)
        : undefined;

const WAIT_INDICATOR_BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:3000/ws";

export const Route = createFileRoute("/lobby/$roomCode")({
    validateSearch: (search: Record<string, unknown>): LobbySearch => ({
        pseudo: asString(search.pseudo),
        color: asColor(search.color),
        token: asString(search.token),
        playerId: asString(search.playerId),
        hostId: asString(search.hostId),
    }),
    component: LobbyPage,
});

function LobbyPage() {
    const { roomCode } = Route.useParams();
    const { pseudo, color, playerId, hostId, token } = Route.useSearch();
    const you = playerId ?? "you";
    const [ready, setReady] = useState(false);
    const [roomState, setRoomState] = useState<RoomState | null>(null);
    const nickname = pseudo ?? "Toi";
    const playerColor = color ?? "chart-1";

    const currentHostId = roomState?.hostId ?? hostId;
    const isHost = !currentHostId || !playerId || currentHostId === playerId;
    const otherPlayersCount = roomState ? roomState.players.length - 1 : 0;
    const notReadyCount = roomState
        ? roomState.players.filter((player) => player.id !== roomState.hostId && !player.lobbyReady)
              .length
        : 0;

    const toggleReady = () => setReady((value) => !value);
    const inviteLink = `${window.location.origin}${paths.joinRoom}?code=${roomCode}`;

    const players: LobbyPlayer[] = roomState
        ? roomState.players.map((player) => {
              const isSelf = player.id === you;
              const isPlayerHost = player.id === roomState.hostId;
              return {
                  id: player.id,
                  nickname: player.nickname,
                  color: player.color,
                  subline: isPlayerHost ? (isSelf ? "Toi · hôte" : "Hôte") : isSelf ? "Toi" : "",
                  badge: isPlayerHost
                      ? { label: "Hôte", className: "bg-chart-2 text-main-foreground" }
                      : isSelf
                        ? ready
                            ? {
                                  label: "Prêt·e",
                                  className: "bg-chart-4 text-main-foreground",
                              }
                            : { label: "Toi", className: "bg-background text-foreground" }
                        : player.lobbyReady
                          ? {
                                label: "Prêt·e",
                                className: "bg-chart-4 text-main-foreground",
                            }
                          : {
                                label: "Pas encore prêt·e",
                                className: "bg-background text-muted-foreground",
                            },
              };
          })
        : isHost
          ? [
                {
                    id: you,
                    nickname,
                    color: playerColor,
                    subline: "Toi · hôte",
                    badge: {
                        label: "Hôte",
                        className: "bg-chart-2 text-main-foreground",
                    },
                },
            ]
          : [
                {
                    id: currentHostId ?? "host",
                    nickname: "L'hôte",
                    color: "chart-1",
                    subline: "Hôte",
                    badge: {
                        label: "Hôte",
                        className: "bg-chart-2 text-main-foreground",
                    },
                },
                {
                    id: you,
                    nickname,
                    color: playerColor,
                    subline: "Toi",
                    badge: ready
                        ? {
                              label: "Prêt·e",
                              className: "bg-chart-4 text-main-foreground",
                          }
                        : { label: "Toi", className: "bg-background text-foreground" },
                },
            ];

    return (
        <>
            {token && (
                <LobbyRealtimeSync token={token} ready={ready} onPlayersUpdated={setRoomState} />
            )}
            <PageLayout
                headerButtons={[
                    <Badge key="room-code" variant="neutral">
                        Salle {roomCode}
                    </Badge>,
                    <Link
                        key="leave"
                        to="/"
                        className={buttonVariants({ variant: "neutral", size: "sm" })}
                    >
                        Quitter
                    </Link>,
                ]}
                className="flex w-full flex-1 flex-col gap-5 px-5 lg:flex-row lg:items-start lg:gap-7 lg:px-12"
            >
                <LobbyPlayersPanel players={players} />

                <div className="flex w-full min-w-0 flex-col gap-5 lg:flex-1">
                    {isHost ? (
                        <>
                            <LobbyGameModePanel />
                            <LobbySoundPackPanel />
                        </>
                    ) : (
                        <>
                            <LobbyGameModeSummary hostLabel="l'hôte" />
                            <LobbySoundPackSummary />
                        </>
                    )}
                </div>

                <div className="flex w-full shrink-0 flex-col gap-5 lg:h-full lg:w-85">
                    <LobbyInvitePanel roomCode={roomCode} inviteLink={inviteLink} />
                    <div className="hidden lg:block lg:min-h-px lg:flex-1" />
                    {isHost ? (
                        <>
                            <p className="text-sm text-muted-foreground">
                                {otherPlayersCount === 0
                                    ? "Aucun autre joueur pour l'instant. Il faut au moins 2 joueurs pour lancer."
                                    : notReadyCount > 0
                                      ? `${notReadyCount} joueur${notReadyCount > 1 ? "s" : ""} sur ${otherPlayersCount} pas encore prêt${notReadyCount > 1 ? "s" : ""}.`
                                      : `${otherPlayersCount} joueur${otherPlayersCount > 1 ? "s" : ""} dans la salle, tout le monde est prêt.`}
                            </p>
                            <Button
                                type="button"
                                size="lg"
                                className="w-full text-base"
                                disabled={otherPlayersCount === 0 || notReadyCount > 0}
                            >
                                Lancer la partie
                            </Button>
                        </>
                    ) : (
                        <ReadyPanel ready={ready} onToggle={toggleReady} />
                    )}
                </div>
            </PageLayout>
        </>
    );
}

type LobbyRealtimeSyncProps = {
    token: string;
    ready: boolean;
    onPlayersUpdated: (state: RoomState) => void;
};

function LobbyRealtimeSync({ token, ready, onPlayersUpdated }: LobbyRealtimeSyncProps) {
    const { status, send } = useWebSocket(`${WS_URL}?token=${token}`, {
        onMessage: (message) => {
            if (message.type === "players_updated") onPlayersUpdated(message.payload);
        },
    });

    useEffect(() => {
        if (status === "open") send({ type: "lobby_ready", payload: { ready } });
    }, [status, ready, send]);

    return null;
}

type ReadyPanelProps = {
    ready: boolean;
    onToggle: () => void;
};

function ReadyPanel({ ready, onToggle }: ReadyPanelProps) {
    return (
        <>
            <div className="flex w-full items-center gap-2.5">
                <div className="flex items-center gap-1" aria-hidden="true">
                    {WAIT_INDICATOR_BAR_HEIGHTS.map((height, index) => (
                        <div
                            // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                            key={index}
                            className="w-1.5 shrink-0 origin-center animate-sound-wave rounded-[3px] bg-main"
                            style={{ height, animationDelay: `${index * 0.12}s` }}
                        />
                    ))}
                </div>
                <p className="flex-1 text-sm text-muted-foreground">
                    En attente que l'hôte lance la partie…
                </p>
            </div>
            <Button
                type="button"
                size="lg"
                className={cn("w-full text-base", ready && "bg-chart-4 text-main-foreground")}
                onClick={onToggle}
            >
                {ready ? "Plus prêt·e" : "Je suis prête"}
            </Button>
        </>
    );
}

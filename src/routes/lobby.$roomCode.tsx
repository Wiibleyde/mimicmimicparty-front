import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { PlayerColorId } from "@/components/custom/color-picker";
import ConnectionLostToast from "@/components/custom/connection-lost-toast";
import HostChangedDialog from "@/components/custom/host-changed-dialog";
import LobbyGameModePanel from "@/components/custom/lobby-game-mode-panel";
import LobbyGameModeSummary from "@/components/custom/lobby-game-mode-summary";
import LobbyInvitePanel from "@/components/custom/lobby-invite-panel";
import LobbyPlayersPanel, { type LobbyPlayer } from "@/components/custom/lobby-players-panel";
import LobbySoundPackPanel from "@/components/custom/lobby-sound-pack-panel";
import LobbySoundPackSummary from "@/components/custom/lobby-sound-pack-summary";
import PageLayout from "@/components/custom/pagelayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ConnectionStatus, useWebSocket } from "@/hooks/useWebSocket";
import { getStoredReady, setStoredReady } from "@/lib/lobby-ready";
import { getLobbySession } from "@/lib/lobby-session";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";
import type { RoomPlayer } from "@/lib/ws/protocol";

type RoomState = {
    hostId: string;
    players: RoomPlayer[];
};

type ConnectionInfo = {
    status: ConnectionStatus;
    retryInMs: number | null;
    retryNow: () => void;
};

const INITIAL_CONNECTION: ConnectionInfo = {
    status: "connecting",
    retryInMs: null,
    retryNow: () => {},
};

type HostChangeNotice = {
    previousHostNickname: string;
    newHostNickname: string;
    newHostColor: PlayerColorId;
};

const WAIT_INDICATOR_BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:3000/ws";

export const Route = createFileRoute("/lobby/$roomCode")({
    component: LobbyPage,
});

function LobbyPage() {
    const { roomCode } = Route.useParams();
    const [session] = useState(() => getLobbySession(roomCode));
    const { pseudo, color, token, playerId, hostId } = session ?? {};
    const you = playerId ?? "you";
    const [ready, setReady] = useState(() => getStoredReady(roomCode, you));
    const [roomState, setRoomState] = useState<RoomState | null>(null);
    const [connection, setConnection] = useState<ConnectionInfo>(INITIAL_CONNECTION);
    const [hostChangeNotice, setHostChangeNotice] = useState<HostChangeNotice | null>(null);
    const previousRoomStateRef = useRef<RoomState | null>(null);
    const nickname = pseudo ?? "Toi";
    const playerColor = color ?? "chart-1";

    useEffect(() => {
        const previous = previousRoomStateRef.current;
        previousRoomStateRef.current = roomState;
        if (!previous || !roomState || previous.hostId === roomState.hostId) return;
        const previousHost = previous.players.find((player) => player.id === previous.hostId);
        const newHost = roomState.players.find((player) => player.id === roomState.hostId);
        if (!previousHost || !newHost) return;
        setHostChangeNotice({
            previousHostNickname: previousHost.nickname,
            newHostNickname: newHost.nickname,
            newHostColor: newHost.color,
        });
    }, [roomState]);

    const currentHostId = roomState?.hostId ?? hostId;
    const isHost = !currentHostId || !playerId || currentHostId === playerId;
    const otherPlayersCount = roomState ? roomState.players.length - 1 : 0;
    const notReadyCount = roomState
        ? roomState.players.filter((player) => player.id !== roomState.hostId && !player.lobbyReady)
              .length
        : 0;

    const toggleReady = () => {
        setReady((value) => {
            const next = !value;
            setStoredReady(roomCode, you, next);
            return next;
        });
    };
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
                <LobbyRealtimeSync
                    token={token}
                    ready={ready}
                    onPlayersUpdated={setRoomState}
                    onConnectionChange={setConnection}
                />
            )}
            {connection.status === "reconnecting" && (
                <ConnectionLostToast
                    retryInMs={connection.retryInMs}
                    onRetry={connection.retryNow}
                />
            )}
            {hostChangeNotice && (
                <HostChangedDialog
                    previousHostNickname={hostChangeNotice.previousHostNickname}
                    newHostNickname={hostChangeNotice.newHostNickname}
                    newHostColor={hostChangeNotice.newHostColor}
                    onAcknowledge={() => setHostChangeNotice(null)}
                />
            )}
            <PageLayout
                headerButtons={[
                    <Badge key="room-code" variant="neutral">
                        Salle {roomCode}
                    </Badge>,
                    <Button
                        key="leave"
                        variant="neutral"
                        size="sm"
                        nativeButton={false}
                        render={<Link to="/" />}
                    >
                        Quitter
                    </Button>,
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
                                      : `${otherPlayersCount} autre${otherPlayersCount > 1 ? "s" : ""} joueur${otherPlayersCount > 1 ? "s" : ""} dans la salle, tout le monde est prêt.`}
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
    onConnectionChange: (connection: ConnectionInfo) => void;
};

function LobbyRealtimeSync({
    token,
    ready,
    onPlayersUpdated,
    onConnectionChange,
}: LobbyRealtimeSyncProps) {
    const { status, retryInMs, retryNow, send } = useWebSocket(`${WS_URL}?token=${token}`, {
        onMessage: (message) => {
            if (message.type === "players_updated") onPlayersUpdated(message.payload);
        },
    });

    useEffect(() => {
        onConnectionChange({ status, retryInMs, retryNow });
    }, [status, retryInMs, retryNow, onConnectionChange]);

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
                {ready ? "Plus prêt·e" : "Je suis prêt·e"}
            </Button>
        </>
    );
}

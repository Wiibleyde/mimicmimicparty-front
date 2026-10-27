import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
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
import { getStoredReady, setStoredReady } from "@/lib/lobby-ready";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";

type LobbySearch = {
    pseudo?: string;
    color?: PlayerColorId;
    token?: string;
    playerId?: string;
    hostId?: string;
};

const asString = (value: unknown): string | undefined =>
    typeof value === "string" ? value : undefined;

const PLAYER_COLOR_IDS: PlayerColorId[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];

const asColor = (value: unknown): PlayerColorId | undefined =>
    typeof value === "string" && (PLAYER_COLOR_IDS as string[]).includes(value)
        ? (value as PlayerColorId)
        : undefined;

const WAIT_INDICATOR_BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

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
    const { pseudo, color, playerId, hostId } = Route.useSearch();
    const you = playerId ?? "you";
    const [ready, setReady] = useState(() => getStoredReady(roomCode, you));

    const nickname = pseudo ?? "Toi";
    const playerColor = color ?? "chart-1";
    const isHost = !hostId || !playerId || hostId === playerId;

    const toggleReady = () => {
        setReady((value) => {
            const next = !value;
            setStoredReady(roomCode, you, next);
            return next;
        });
    };
    const inviteLink = `${window.location.origin}${paths.joinRoom}?code=${roomCode}`;

    const players: LobbyPlayer[] = isHost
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
                  id: hostId ?? "host",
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
                      ? { label: "Prêt·e", className: "bg-chart-4 text-main-foreground" }
                      : { label: "Toi", className: "bg-background text-foreground" },
              },
          ];

    return (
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
            className="flex w-full flex-1 items-start gap-7 px-5 md:px-12"
        >
            <LobbyPlayersPanel players={players} />

            <div className="flex min-w-0 flex-1 flex-col gap-5">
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

            <div className="flex h-full w-85 shrink-0 flex-col gap-5">
                <LobbyInvitePanel roomCode={roomCode} inviteLink={inviteLink} />
                <div className="min-h-px flex-1" />
                {isHost ? (
                    <>
                        <p className="text-sm text-muted-foreground">
                            Aucun autre joueur pour l'instant. Tu peux lancer quand tu veux, même
                            seul·e.
                        </p>
                        <Button type="button" size="lg" className="w-full text-base">
                            Lancer la partie
                        </Button>
                    </>
                ) : (
                    <ReadyPanel ready={ready} onToggle={toggleReady} />
                )}
            </div>
        </PageLayout>
    );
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

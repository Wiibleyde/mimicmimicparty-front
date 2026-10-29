import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import LobbyGameModePanel from "@/components/custom/lobby-game-mode-panel";
import LobbyInvitePanel from "@/components/custom/lobby-invite-panel";
import LobbyPlayersPanel from "@/components/custom/lobby-players-panel";
import LobbySoundPackPanel from "@/components/custom/lobby-sound-pack-panel";
import PageLayout from "@/components/custom/pagelayout";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { getLobbySession } from "@/lib/lobby-session";
import { paths } from "@/lib/paths";

export const Route = createFileRoute("/lobby/$roomCode")({
    component: LobbyPage,
});

function LobbyPage() {
    const { roomCode } = Route.useParams();
    const [session] = useState(() => getLobbySession(roomCode));
    const pseudo = session?.pseudo;
    const color = session?.color;

    const hostNickname = pseudo ?? "Toi";
    const hostColor = color ?? "chart-1";
    const inviteLink = `${window.location.origin}${paths.joinRoom}?code=${roomCode}`;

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
            className="flex w-full flex-1 flex-col gap-5 px-5 lg:flex-row lg:items-start lg:gap-7 lg:px-12"
        >
            <LobbyPlayersPanel hostNickname={hostNickname} hostColor={hostColor} />

            <div className="flex w-full min-w-0 flex-col gap-5 lg:flex-1">
                <LobbyGameModePanel />
                <LobbySoundPackPanel />
            </div>

            <div className="flex w-full shrink-0 flex-col gap-5 lg:h-full lg:w-85">
                <LobbyInvitePanel roomCode={roomCode} inviteLink={inviteLink} />
                <div className="hidden lg:block lg:min-h-px lg:flex-1" />
                <p className="text-sm text-muted-foreground">
                    Aucun autre joueur pour l'instant. Tu peux lancer quand tu veux, même seul·e.
                </p>
                <Button type="button" size="lg" className="w-full text-base">
                    Lancer la partie
                </Button>
            </div>
        </PageLayout>
    );
}

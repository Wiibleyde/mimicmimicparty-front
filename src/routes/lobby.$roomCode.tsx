import { createFileRoute, Link } from "@tanstack/react-router";
import type { PlayerColorId } from "@/components/custom/color-picker";
import LobbyGameModePanel from "@/components/custom/lobby-game-mode-panel";
import LobbyInvitePanel from "@/components/custom/lobby-invite-panel";
import LobbyPlayersPanel from "@/components/custom/lobby-players-panel";
import LobbySoundPackPanel from "@/components/custom/lobby-sound-pack-panel";
import PageLayout from "@/components/custom/pagelayout";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { paths } from "@/lib/paths";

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
    const { pseudo, color } = Route.useSearch();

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

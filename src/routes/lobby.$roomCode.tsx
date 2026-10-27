import { createFileRoute, Link } from "@tanstack/react-router";
import CopyButton from "@/components/custom/copy-button";
import PageLayout from "@/components/custom/pagelayout";
import { buttonVariants } from "@/components/ui/button";

type LobbySearch = {
    pseudo?: string;
    token?: string;
    playerId?: string;
    hostId?: string;
};

const asString = (value: unknown): string | undefined =>
    typeof value === "string" ? value : undefined;

export const Route = createFileRoute("/lobby/$roomCode")({
    validateSearch: (search: Record<string, unknown>): LobbySearch => ({
        pseudo: asString(search.pseudo),
        token: asString(search.token),
        playerId: asString(search.playerId),
        hostId: asString(search.hostId),
    }),
    component: LobbyPage,
});

function LobbyPage() {
    const { roomCode } = Route.useParams();
    const { pseudo } = Route.useSearch();

    return (
        <PageLayout
            headerButtons={[
                <Link
                    key="back"
                    to="/join"
                    className={buttonVariants({ variant: "neutral", size: "sm" })}
                >
                    ← Retour
                </Link>,
            ]}
            className="flex w-full flex-1 flex-col items-center justify-center gap-4 px-5 text-center"
        >
            <p className="font-grotesque text-2xl font-bold text-foreground">Lobby de la salle</p>
            <div className="flex items-center gap-3">
                <p className="font-grotesque text-5xl font-bold tracking-[-0.48px] text-foreground">
                    {roomCode}
                </p>
                <CopyButton value={roomCode} label="Copier le code" />
            </div>
            <p className="text-base text-muted-foreground">
                {pseudo && `Bienvenue ${pseudo}, `}partage ce code avec tes amis. Le reste du lobby
                (joueurs, mode de jeu, pack de sons) arrive avec le ticket D-6.
            </p>
        </PageLayout>
    );
}

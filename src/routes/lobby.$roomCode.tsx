import { createFileRoute, Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import { buttonVariants } from "@/components/ui/button";

type LobbySearch = {
    pseudo?: string;
};

export const Route = createFileRoute("/lobby/$roomCode")({
    validateSearch: (search: Record<string, unknown>): LobbySearch => ({
        pseudo: typeof search.pseudo === "string" ? search.pseudo : undefined,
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
            <p className="font-grotesque text-2xl font-bold text-foreground">
                Lobby de la salle {roomCode}
            </p>
            <p className="text-base text-muted-foreground">
                {pseudo && `Bienvenue ${pseudo}, `}cet écran arrive avec le ticket du lobby invité
                (D-6).
            </p>
        </PageLayout>
    );
}

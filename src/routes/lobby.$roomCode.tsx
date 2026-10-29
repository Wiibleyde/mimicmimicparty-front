import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import CopyButton from "@/components/custom/copy-button";
import PageLayout from "@/components/custom/pagelayout";
import { buttonVariants } from "@/components/ui/button";
import { getLobbySession } from "@/lib/lobby-session";

export const Route = createFileRoute("/lobby/$roomCode")({
    component: LobbyPage,
});

function LobbyPage() {
    const { roomCode } = Route.useParams();
    const [session] = useState(() => getLobbySession(roomCode));
    const pseudo = session?.pseudo;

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

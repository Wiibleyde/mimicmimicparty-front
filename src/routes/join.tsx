import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import FormErrorBanner from "@/components/custom/form-error-banner";
import MicTest from "@/components/custom/mic-test";
import PageLayout from "@/components/custom/pagelayout";
import RoomCodeInput from "@/components/custom/room-code-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROOM_CODE_LENGTH = 5;

async function checkRoomCode(_code: string): Promise<boolean> {
    // Pas encore de message WS pour verifier une salle cote back : toute tentative est invalide.
    return false;
}

export const Route = createFileRoute("/join")({
    component: JoinPage,
});

function JoinPage() {
    const navigate = useNavigate();
    const [pseudo, setPseudo] = useState("");
    const [roomCode, setRoomCode] = useState("");
    const [error, setError] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    const canSubmit = pseudo.trim().length > 0 && roomCode.length === ROOM_CODE_LENGTH;

    const handleRoomCodeChange = (value: string) => {
        setRoomCode(value);
        setError(false);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit || isChecking) return;

        setIsChecking(true);
        const isValid = await checkRoomCode(roomCode);
        setIsChecking(false);

        if (!isValid) {
            setError(true);
            return;
        }

        navigate({
            to: "/lobby/$roomCode",
            params: { roomCode },
            search: { pseudo: pseudo.trim() },
        });
    };

    return (
        <PageLayout
            headerButtons={[
                <Link
                    key="back"
                    to="/"
                    className={buttonVariants({ variant: "neutral", size: "sm" })}
                >
                    ← Retour
                </Link>,
            ]}
            className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12"
        >
            <form
                onSubmit={handleSubmit}
                className="flex w-full flex-1 flex-col gap-5 md:w-[520px] md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow"
            >
                <div className="flex flex-col gap-2">
                    <h1 className="w-full font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground">
                        Rejoindre une salle
                    </h1>
                    <p className="text-base text-muted-foreground">
                        Entre le code à 5 caractères que l'hôte t'a donné.
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="room-code" className="font-sans text-base font-bold">
                        Code de la salle
                    </Label>
                    <RoomCodeInput
                        id="room-code"
                        value={roomCode}
                        onChange={handleRoomCodeChange}
                        error={error}
                    />
                </div>

                {error && (
                    <FormErrorBanner
                        title="Code introuvable"
                        description="Aucune salle avec ce code. Vérifie les lettres (O et 0 se ressemblent), ou demande un nouveau lien à l'hôte."
                    />
                )}

                <div className="flex flex-col gap-2">
                    <Label htmlFor="pseudo" className="font-sans text-base font-bold">
                        Ton pseudo
                    </Label>
                    <Input
                        id="pseudo"
                        value={pseudo}
                        onChange={(event) => setPseudo(event.target.value)}
                        placeholder="Ton pseudo"
                    />
                </div>

                <MicTest />

                <div className="min-h-px flex-1 md:hidden" />

                <p className="text-sm text-muted-foreground">
                    Le code est insensible à la casse. Une salle accueille 5 joueurs maximum.
                </p>

                <Button
                    type="submit"
                    className="w-full text-base"
                    disabled={!canSubmit || isChecking}
                >
                    Rejoindre
                </Button>
            </form>
        </PageLayout>
    );
}

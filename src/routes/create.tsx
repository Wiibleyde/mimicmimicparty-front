import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useId, useState } from "react";
import ColorPicker, { type PlayerColorId } from "@/components/custom/color-picker";
import FormErrorBanner from "@/components/custom/form-error-banner";
import MicTest from "@/components/custom/mic-test";
import PageLayout from "@/components/custom/pagelayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHeadphonesTip } from "@/hooks/use-headphones-tip";
import type { MicrophoneStatus } from "@/hooks/use-microphone";
import { createRoom, RoomError } from "@/lib/api/rooms";
import { storeLobbySession } from "@/lib/lobby-session";

const PSEUDO_MAX_LENGTH = 16;

type BannerError = {
    title: string;
    description: string;
};

export const Route = createFileRoute("/create")({
    component: CreateRoomPage,
});

function CreateRoomPage() {
    useHeadphonesTip();
    const navigate = useNavigate();
    const colorLabelId = useId();
    const [pseudo, setPseudo] = useState("");
    const [color, setColor] = useState<PlayerColorId>("chart-1");
    const [bannerError, setBannerError] = useState<BannerError | null>(null);
    const [micStatus, setMicStatus] = useState<MicrophoneStatus>("idle");

    const trimmedPseudo = pseudo.trim();
    const micTested = micStatus === "granted";
    const canSubmit = trimmedPseudo.length > 0 && micTested;

    const createMutation = useMutation({
        mutationFn: (nickname: string) => createRoom(nickname, color),
        onSuccess: (data) => {
            storeLobbySession(data.code, {
                pseudo: trimmedPseudo,
                color,
                token: data.token,
                sessionToken: data.sessionToken,
                playerId: data.playerId,
                hostId: data.hostId,
            });
            navigate({
                to: "/lobby/$roomCode",
                params: { roomCode: data.code },
            });
        },
        onError: (error) => {
            if (error instanceof RoomError && error.code === "NETWORK_ERROR") {
                setBannerError({
                    title: "Connexion impossible",
                    description: "Le serveur ne répond pas. Vérifie ta connexion et réessaie.",
                });
                return;
            }
            setBannerError({
                title: "Erreur",
                description:
                    error instanceof RoomError
                        ? error.message
                        : "Une erreur inattendue est survenue.",
            });
        },
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit || createMutation.isPending) return;

        setBannerError(null);
        createMutation.mutate(trimmedPseudo);
    };

    return (
        <PageLayout
            headerButtons={[
                <Button
                    key="back"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    ← Retour
                </Button>,
            ]}
            className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12"
        >
            <form
                onSubmit={handleSubmit}
                className="flex w-full flex-1 flex-col gap-5 md:w-[520px] md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow"
            >
                <div className="flex flex-col gap-2">
                    <h1 className="w-full font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground">
                        Créer une salle
                    </h1>
                    <p className="text-base text-muted-foreground">
                        Tu seras l'hôte : tu choisiras le mode et le pack dans le lobby.
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="pseudo" className="font-sans text-base font-bold">
                        Ton pseudo
                    </Label>
                    <Input
                        id="pseudo"
                        value={pseudo}
                        onChange={(event) => setPseudo(event.target.value)}
                        placeholder="Ton pseudo"
                        maxLength={PSEUDO_MAX_LENGTH}
                    />
                    <p className="text-sm text-muted-foreground">
                        Visible par les autres joueurs. {PSEUDO_MAX_LENGTH} caractères max.
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <span id={colorLabelId} className="font-sans text-base font-bold">
                        Ta couleur
                    </span>
                    <ColorPicker
                        value={color}
                        onChange={setColor}
                        initial={trimmedPseudo.charAt(0).toUpperCase()}
                        aria-labelledby={colorLabelId}
                    />
                </div>

                {bannerError && (
                    <FormErrorBanner
                        title={bannerError.title}
                        description={bannerError.description}
                    />
                )}

                <div className="flex flex-col gap-2">
                    <MicTest onStatusChange={setMicStatus} />
                    {!micTested && (
                        <p className="text-sm text-muted-foreground">
                            Teste ton micro pour pouvoir créer la salle.
                        </p>
                    )}
                </div>

                <div className="min-h-px flex-1 md:hidden" />

                <Button
                    type="submit"
                    className="w-full text-base"
                    disabled={!canSubmit || createMutation.isPending}
                >
                    Créer la salle
                </Button>
            </form>
        </PageLayout>
    );
}

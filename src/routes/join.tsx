import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useId, useState } from "react";
import ColorPicker, { type PlayerColorId } from "@/components/custom/color-picker";
import FormErrorBanner from "@/components/custom/form-error-banner";
import GameStartedScreen from "@/components/custom/game-started-screen";
import JoinInvitationForm from "@/components/custom/join-invitation-form";
import MicTest from "@/components/custom/mic-test";
import PageLayout from "@/components/custom/pagelayout";
import RoomCodeInput from "@/components/custom/room-code-input";
import RoomFullScreen from "@/components/custom/room-full-screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHeadphonesTip } from "@/hooks/use-headphones-tip";
import type { MicrophoneStatus } from "@/hooks/use-microphone";
import { joinRoom, RoomError } from "@/lib/api/rooms";
import { storeLobbySession } from "@/lib/lobby-session";
import { cn } from "@/lib/utils";

const ROOM_CODE_LENGTH = 5;

type JoinSearch = {
    code?: string;
};

type BannerError = {
    title: string;
    description: string;
};

type ScreenError = "ROOM_FULL" | "GAME_STARTED";

export const Route = createFileRoute("/join")({
    validateSearch: (search: Record<string, unknown>): JoinSearch => {
        const code =
            typeof search.code === "number" && Number.isSafeInteger(search.code)
                ? String(search.code)
                : search.code;
        return {
            code: typeof code === "string" && /^\d{1,5}$/.test(code) ? code : undefined,
        };
    },
    component: JoinPage,
});

function JoinPage() {
    useHeadphonesTip();
    const navigate = useNavigate();
    const colorLabelId = useId();
    const { code } = Route.useSearch();
    const isInvitation = code?.length === ROOM_CODE_LENGTH;
    const [pseudo, setPseudo] = useState("");
    const [color, setColor] = useState<PlayerColorId>("chart-1");
    const [roomCode, setRoomCode] = useState(code ?? "");
    const [bannerError, setBannerError] = useState<BannerError | null>(null);
    const [codeInvalid, setCodeInvalid] = useState(false);
    const [pseudoError, setPseudoError] = useState<string | null>(null);
    const [screenError, setScreenError] = useState<ScreenError | null>(null);
    const [micStatus, setMicStatus] = useState<MicrophoneStatus>("idle");

    const micTested = micStatus === "granted";
    const canSubmit = pseudo.trim().length > 0 && roomCode.length === ROOM_CODE_LENGTH && micTested;

    const joinMutation = useMutation({
        mutationFn: ({ code, nickname }: { code: string; nickname: string }) =>
            joinRoom(code, nickname, color),
        onSuccess: (data) => {
            storeLobbySession(data.code, {
                pseudo: pseudo.trim(),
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
            const code = error instanceof RoomError ? error.code : "UNKNOWN";
            const message =
                error instanceof RoomError ? error.message : "Une erreur inattendue est survenue.";

            switch (code) {
                case "ROOM_NOT_FOUND":
                    setBannerError({
                        title: "Code introuvable",
                        description:
                            "Aucune salle avec ce code. Vérifie les chiffres, ou demande un nouveau lien à l'hôte.",
                    });
                    setCodeInvalid(true);
                    break;
                case "NICKNAME_TAKEN":
                    setPseudoError(message);
                    break;
                case "ROOM_FULL":
                    setScreenError("ROOM_FULL");
                    break;
                case "GAME_STARTED":
                    setScreenError("GAME_STARTED");
                    break;
                case "NETWORK_ERROR":
                    setBannerError({
                        title: "Connexion impossible",
                        description: "Le serveur ne répond pas. Vérifie ta connexion et réessaie.",
                    });
                    break;
                default:
                    setBannerError({ title: "Erreur", description: message });
            }
        },
    });

    const handleRoomCodeChange = (value: string) => {
        setRoomCode(value);
        setBannerError(null);
        setCodeInvalid(false);
    };

    const handlePseudoChange = (value: string) => {
        setPseudo(value);
        setPseudoError(null);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit || joinMutation.isPending) return;

        setBannerError(null);
        setPseudoError(null);
        setCodeInvalid(false);
        joinMutation.mutate({ code: roomCode, nickname: pseudo.trim() });
    };

    if (screenError === "ROOM_FULL") return <RoomFullScreen />;
    if (screenError === "GAME_STARTED") return <GameStartedScreen />;

    if (isInvitation) {
        return (
            <PageLayout className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12">
                <JoinInvitationForm
                    roomCode={roomCode}
                    pseudo={pseudo}
                    onPseudoChange={handlePseudoChange}
                    pseudoError={pseudoError}
                    bannerError={bannerError}
                    onMicStatusChange={setMicStatus}
                    canSubmit={canSubmit}
                    pending={joinMutation.isPending}
                    onSubmit={handleSubmit}
                />
            </PageLayout>
        );
    }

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
                        Rejoindre une salle
                    </h1>
                    <p className="text-base text-muted-foreground">
                        Entre le code à 5 chiffres que l'hôte t'a donné.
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
                        error={codeInvalid}
                    />
                </div>

                {bannerError && (
                    <FormErrorBanner
                        title={bannerError.title}
                        description={bannerError.description}
                    />
                )}

                <div className="flex flex-col gap-2">
                    <Label htmlFor="pseudo" className="font-sans text-base font-bold">
                        Ton pseudo
                    </Label>
                    <Input
                        id="pseudo"
                        value={pseudo}
                        onChange={(event) => handlePseudoChange(event.target.value)}
                        placeholder="Ton pseudo"
                        className={cn(pseudoError && "border-[3px] border-main")}
                    />
                    {pseudoError && <p className="text-sm font-medium text-main">{pseudoError}</p>}
                </div>

                <div className="flex flex-col gap-2">
                    <span id={colorLabelId} className="font-sans text-base font-bold">
                        Ta couleur
                    </span>
                    <ColorPicker
                        value={color}
                        onChange={setColor}
                        initial={pseudo.trim().charAt(0).toUpperCase()}
                        aria-labelledby={colorLabelId}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <MicTest onStatusChange={setMicStatus} />
                    {!micTested && (
                        <p className="text-sm text-muted-foreground">
                            Teste ton micro pour pouvoir rejoindre la salle.
                        </p>
                    )}
                </div>

                <div className="min-h-px flex-1 md:hidden" />

                <p className="text-sm text-muted-foreground">
                    Une salle accueille 8 joueurs maximum.
                </p>

                <Button
                    type="submit"
                    className="w-full text-base"
                    disabled={!canSubmit || joinMutation.isPending}
                >
                    Rejoindre
                </Button>
            </form>
        </PageLayout>
    );
}

import { Link } from "@tanstack/react-router";
import { centeredCardClassName } from "@/components/custom/centered-page";
import FormErrorBanner from "@/components/custom/form-error-banner";
import GameStartedScreen from "@/components/custom/room-entry/game-started-screen";
import JoinCodeStep from "@/components/custom/room-entry/join-code-step";
import JoinMicStep from "@/components/custom/room-entry/join-mic-step";
import JoinProfileStep from "@/components/custom/room-entry/join-profile-step";
import JoinStepIndicator from "@/components/custom/room-entry/join-step-indicator";
import RoomEntryLayout from "@/components/custom/room-entry/room-entry-layout";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import RoomFullScreen from "@/components/custom/room-entry/room-full-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useHeadphonesTip } from "@/hooks/mic/use-headphones-tip";
import { type JoinRoomForm, useJoinRoomForm } from "@/hooks/room-entry/use-join-room-form";
import { paths } from "@/lib/paths";

type JoinRoomPageProps = {
    code: string | undefined;
};

const STEP_CONTENT = {
    code: JoinCodeStep,
    profile: JoinProfileStep,
    mic: JoinMicStep,
} as const;

const submitLabel = ({ step, pending }: JoinRoomForm) => {
    if (step === "mic") return pending ? "Connexion…" : "Rejoindre la partie";
    if (step === "code" && pending) return "Recherche de la salle…";
    return "Continuer";
};

const JoinRoomPage = ({ code }: JoinRoomPageProps) => {
    useHeadphonesTip();
    const form = useJoinRoomForm(code);

    if (form.screenError === "ROOM_FULL") return <RoomFullScreen />;
    if (form.screenError === "GAME_STARTED") return <GameStartedScreen />;

    const StepContent = STEP_CONTENT[form.step];

    return (
        <RoomEntryLayout>
            <form onSubmit={form.handleSubmit} className={centeredCardClassName(form.isInvitation)}>
                {form.isInvitation && (
                    <Badge className="bg-chart-3 text-main-foreground text-sm">Invitation</Badge>
                )}
                <JoinStepIndicator step={form.step} />

                <StepContent form={form} />

                {form.bannerError && <FormErrorBanner {...form.bannerError} />}

                <div className="flex w-full gap-2.5">
                    {form.canGoBack && (
                        <Button type="button" variant="neutral" onClick={form.goBack}>
                            ← Précédent
                        </Button>
                    )}
                    <div className="flex-1">
                        <RoomEntrySubmitButton disabled={!form.canContinue || form.pending}>
                            {submitLabel(form)}
                        </RoomEntrySubmitButton>
                    </div>
                </div>
                <p className="text-sm text-muted-foreground">
                    Une salle accueille 8 joueurs maximum, chacun avec sa couleur. Pas envie de
                    jouer ?{" "}
                    <Link to={paths.watchRoom} className="font-bold underline">
                        Regarder et voter
                    </Link>
                </p>
            </form>
        </RoomEntryLayout>
    );
};

export default JoinRoomPage;

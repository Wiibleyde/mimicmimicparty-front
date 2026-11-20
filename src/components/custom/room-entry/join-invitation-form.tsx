import { centeredCardClassName } from "@/components/custom/centered-page";
import FormErrorBanner from "@/components/custom/form-error-banner";
import MicTestField from "@/components/custom/room-entry/mic-test-field";
import PseudoField from "@/components/custom/room-entry/pseudo-field";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import { Badge } from "@/components/ui/badge";
import type { JoinRoomForm } from "@/hooks/room-entry/use-join-room-form";

const JoinInvitationForm = ({ form }: { form: JoinRoomForm }) => (
    <form onSubmit={form.handleSubmit} className={centeredCardClassName(true)}>
        <Badge className="bg-chart-3 text-main-foreground text-sm">Invitation</Badge>
        <RoomEntryHeading
            title="On t'invite à jouer"
            description={`Salle ${form.roomCode} · Mode Classique`}
        />

        <PseudoField
            value={form.pseudo}
            onChange={form.handlePseudoChange}
            error={form.pseudoError}
            hint="Pas de compte : choisis juste un nom."
        />

        <MicTestField
            onStatusChange={form.setMicStatus}
            micTested={form.micTested}
            action="rejoindre la salle"
        />

        {form.bannerError && <FormErrorBanner {...form.bannerError} />}

        <RoomEntrySubmitButton disabled={!form.canSubmit || form.pending}>
            Rejoindre la partie
        </RoomEntrySubmitButton>
        <p className="text-sm text-muted-foreground">
            Si la salle est pleine ou que la partie a commencé, on te le dit ici.
        </p>
    </form>
);

export default JoinInvitationForm;

import { centeredCardClassName } from "@/components/custom/centered-page";
import FormErrorBanner from "@/components/custom/form-error-banner";
import ColorField from "@/components/custom/room-entry/color-field";
import MicTestField from "@/components/custom/room-entry/mic-test-field";
import PseudoField from "@/components/custom/room-entry/pseudo-field";
import RoomCodeInput from "@/components/custom/room-entry/room-code-input";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import { Label } from "@/components/ui/label";
import type { JoinRoomForm } from "@/hooks/room-entry/use-join-room-form";
import { ROOM_CODE_LENGTH } from "@/lib/room-entry/limits";

const JoinCodeForm = ({ form }: { form: JoinRoomForm }) => (
    <form onSubmit={form.handleSubmit} className={centeredCardClassName()}>
        <RoomEntryHeading
            title="Rejoindre une salle"
            description={`Entre le code à ${ROOM_CODE_LENGTH} chiffres que l'hôte t'a donné.`}
        />

        <div className="flex flex-col gap-2">
            <Label htmlFor="room-code" className="font-sans text-base font-bold">
                Code de la salle
            </Label>
            <RoomCodeInput
                id="room-code"
                value={form.roomCode}
                onChange={form.handleRoomCodeChange}
                error={form.codeInvalid}
            />
        </div>

        {form.bannerError && <FormErrorBanner {...form.bannerError} />}

        <PseudoField
            value={form.pseudo}
            onChange={form.handlePseudoChange}
            error={form.pseudoError}
        />

        <ColorField
            value={form.color}
            onChange={form.setColor}
            trimmedPseudo={form.trimmedPseudo}
        />

        <MicTestField
            onStatusChange={form.setMicStatus}
            micTested={form.micTested}
            action="rejoindre la salle"
        />

        <div className="min-h-px flex-1 md:hidden" />

        <p className="text-sm text-muted-foreground">Une salle accueille 8 joueurs maximum.</p>

        <RoomEntrySubmitButton disabled={!form.canSubmit || form.pending}>
            Rejoindre
        </RoomEntrySubmitButton>
    </form>
);

export default JoinCodeForm;

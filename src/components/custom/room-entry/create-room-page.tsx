import { centeredCardClassName } from "@/components/custom/centered-page";
import FormErrorBanner from "@/components/custom/form-error-banner";
import ColorField from "@/components/custom/room-entry/color-field";
import MicTestField from "@/components/custom/room-entry/mic-test-field";
import PseudoField from "@/components/custom/room-entry/pseudo-field";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import RoomEntryLayout from "@/components/custom/room-entry/room-entry-layout";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import { useCreateRoomForm } from "@/hooks/room-entry/use-create-room-form";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

const CreateRoomPage = () => {
    const form = useCreateRoomForm();

    return (
        <RoomEntryLayout>
            <form onSubmit={form.handleSubmit} className={centeredCardClassName()}>
                <RoomEntryHeading
                    title="Créer une salle"
                    description="Tu choisiras le mode et les sons juste après."
                />

                <PseudoField
                    value={form.pseudo}
                    onChange={form.handlePseudoChange}
                    error={form.pseudoError}
                    hint="Les autres joueurs te verront sous ce nom."
                    maxLength={PSEUDO_MAX_LENGTH}
                    locked={form.pseudoLocked}
                />

                <ColorField
                    value={form.color}
                    onChange={form.setColor}
                    trimmedPseudo={form.trimmedPseudo}
                />

                {form.bannerError && <FormErrorBanner {...form.bannerError} />}

                <MicTestField
                    onStatusChange={form.setMicStatus}
                    micTested={form.micTested}
                    action="créer la salle"
                />

                <RoomEntrySubmitButton disabled={!form.canSubmit || form.pending}>
                    Créer la salle
                </RoomEntrySubmitButton>
            </form>
        </RoomEntryLayout>
    );
};

export default CreateRoomPage;

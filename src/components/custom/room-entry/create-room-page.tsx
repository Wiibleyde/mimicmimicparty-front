import { centeredCardClassName } from "@/components/custom/centered-page";
import FormErrorBanner from "@/components/custom/form-error-banner";
import ColorField from "@/components/custom/room-entry/color-field";
import MicTestField from "@/components/custom/room-entry/mic-test-field";
import PseudoField from "@/components/custom/room-entry/pseudo-field";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import RoomEntryLayout from "@/components/custom/room-entry/room-entry-layout";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import { useHeadphonesTip } from "@/hooks/mic/use-headphones-tip";
import { useCreateRoomForm } from "@/hooks/room-entry/use-create-room-form";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

const CreateRoomPage = () => {
    useHeadphonesTip();
    const form = useCreateRoomForm();

    return (
        <RoomEntryLayout>
            <form onSubmit={form.handleSubmit} className={centeredCardClassName()}>
                <RoomEntryHeading
                    title="Créer une salle"
                    description="Tu seras l'hôte : tu choisiras le mode et le pack dans le lobby."
                />

                <PseudoField
                    value={form.pseudo}
                    onChange={form.handlePseudoChange}
                    error={form.pseudoError}
                    hint={`Visible par les autres joueurs. ${PSEUDO_MAX_LENGTH} caractères max.`}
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

                <div className="min-h-px flex-1 md:hidden" />

                <RoomEntrySubmitButton disabled={!form.canSubmit || form.pending}>
                    Créer la salle
                </RoomEntrySubmitButton>
            </form>
        </RoomEntryLayout>
    );
};

export default CreateRoomPage;

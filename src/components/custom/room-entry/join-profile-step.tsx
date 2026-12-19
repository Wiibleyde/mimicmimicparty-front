import ColorField from "@/components/custom/room-entry/color-field";
import PseudoField from "@/components/custom/room-entry/pseudo-field";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import type { JoinRoomForm } from "@/hooks/room-entry/use-join-room-form";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

const JoinProfileStep = ({ form }: { form: JoinRoomForm }) => {
    const { roomCode, preview } = form;
    const summary = preview
        ? `Salle ${roomCode} de ${preview.hostNickname} · ${preview.players.length}/${preview.capacity} joueurs`
        : `Salle ${roomCode}`;

    return (
        <>
            <RoomEntryHeading title="Ton profil" description={summary} />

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
                onChange={form.handleColorChange}
                trimmedPseudo={form.trimmedPseudo}
                takenColors={form.takenColors}
                error={form.colorError}
            />
        </>
    );
};

export default JoinProfileStep;

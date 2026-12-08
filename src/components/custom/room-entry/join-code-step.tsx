import RoomCodeInput from "@/components/custom/room-entry/room-code-input";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import { Label } from "@/components/ui/label";
import type { JoinRoomForm } from "@/hooks/room-entry/use-join-room-form";
import { ROOM_CODE_LENGTH } from "@/lib/room-entry/limits";

const JoinCodeStep = ({ form }: { form: JoinRoomForm }) => (
    <>
        {form.isInvitation ? (
            <RoomEntryHeading
                title="On t'invite à jouer"
                description={`Salle ${form.roomCode} · Mode Classique`}
            />
        ) : (
            <RoomEntryHeading
                title="Rejoindre une salle"
                description={`Entre le code à ${ROOM_CODE_LENGTH} chiffres que l'hôte t'a donné.`}
            />
        )}

        <div className="flex flex-col gap-2">
            <Label htmlFor="room-code" className="font-sans text-base font-bold">
                Code de la salle
            </Label>
            <RoomCodeInput
                id="room-code"
                value={form.roomCode}
                onChange={form.handleRoomCodeChange}
                error={form.codeInvalid}
                disabled={form.pending}
            />
        </div>
    </>
);

export default JoinCodeStep;

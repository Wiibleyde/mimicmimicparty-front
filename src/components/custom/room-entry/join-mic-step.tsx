import PlayerAvatar from "@/components/custom/player-avatar";
import MicTestField from "@/components/custom/room-entry/mic-test-field";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import type { JoinRoomForm } from "@/hooks/room-entry/use-join-room-form";

const JoinMicStep = ({ form }: { form: JoinRoomForm }) => (
    <>
        <RoomEntryHeading
            title="Teste ton micro"
            description="Dernière étape : vérifie qu'on t'entend bien avant d'entrer."
        />

        <div className="flex items-center gap-3 rounded-base border-2 border-border bg-background px-3 py-2.5">
            <PlayerAvatar nickname={form.trimmedPseudo} color={form.color} />
            <p className="min-w-0 truncate text-base">
                Tu entres en tant que <span className="font-bold">{form.trimmedPseudo}</span>
            </p>
        </div>

        <MicTestField
            onStatusChange={form.setMicStatus}
            micTested={form.micTested}
            action="rejoindre la salle"
        />
    </>
);

export default JoinMicStep;

import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { centeredCardClassName } from "@/components/custom/centered-page";
import RoomCodeInput from "@/components/custom/room-entry/room-code-input";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import RoomEntryLayout from "@/components/custom/room-entry/room-entry-layout";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import { Label } from "@/components/ui/label";
import { ROOM_CODE_LENGTH } from "@/lib/room-entry/limits";

const WatchCodePage = () => {
    const navigate = useNavigate();
    const [roomCode, setRoomCode] = useState("");

    return (
        <RoomEntryLayout>
            <form
                className={centeredCardClassName()}
                onSubmit={(event) => {
                    event.preventDefault();
                    navigate({ to: "/watch/$roomCode", params: { roomCode } });
                }}
            >
                <RoomEntryHeading
                    title="Regarder une partie"
                    description={`Entre le code à ${ROOM_CODE_LENGTH} chiffres affiché par l'hôte.`}
                />
                <div className="flex flex-col gap-2">
                    <Label htmlFor="watch-code" className="font-sans text-base font-bold">
                        Code de la salle
                    </Label>
                    <RoomCodeInput id="watch-code" value={roomCode} onChange={setRoomCode} />
                </div>
                <RoomEntrySubmitButton disabled={roomCode.length !== ROOM_CODE_LENGTH}>
                    Continuer
                </RoomEntrySubmitButton>
            </form>
        </RoomEntryLayout>
    );
};

export default WatchCodePage;

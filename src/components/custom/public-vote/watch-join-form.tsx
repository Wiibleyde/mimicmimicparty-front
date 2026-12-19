import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { centeredCardClassName } from "@/components/custom/centered-page";
import FormErrorBanner from "@/components/custom/form-error-banner";
import RoomEntryHeading from "@/components/custom/room-entry/room-entry-heading";
import RoomEntryLayout from "@/components/custom/room-entry/room-entry-layout";
import RoomEntrySubmitButton from "@/components/custom/room-entry/room-entry-submit-button";
import TextField from "@/components/custom/text-field";
import { watchRoom } from "@/lib/api/audience";
import type { WatchSession } from "@/lib/public-vote/watch-session";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

type WatchJoinFormProps = {
    roomCode: string;
    onJoined: (session: WatchSession) => void;
};

const WatchJoinForm = ({ roomCode, onJoined }: WatchJoinFormProps) => {
    const [nickname, setNickname] = useState("");
    const { mutate, isPending, error } = useMutation({
        mutationFn: () => watchRoom(roomCode, nickname.trim()),
        onSuccess: onJoined,
    });

    return (
        <RoomEntryLayout>
            <form
                className={centeredCardClassName()}
                onSubmit={(event) => {
                    event.preventDefault();
                    mutate();
                }}
            >
                <RoomEntryHeading
                    title="Regarder la partie"
                    description={`Salle ${roomCode} · sans micro ni compte, tu votes pour la meilleure imitation.`}
                />
                <TextField
                    label="Ton pseudo (facultatif)"
                    value={nickname}
                    onChange={setNickname}
                    maxLength={PSEUDO_MAX_LENGTH}
                />
                {error && (
                    <FormErrorBanner
                        title="Impossible de regarder cette salle"
                        description={error.message}
                    />
                )}
                <RoomEntrySubmitButton disabled={isPending}>
                    {isPending ? "Connexion…" : "Regarder"}
                </RoomEntrySubmitButton>
            </form>
        </RoomEntryLayout>
    );
};

export default WatchJoinForm;

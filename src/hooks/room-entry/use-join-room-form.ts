import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useEnterLobby } from "@/hooks/room-entry/use-enter-lobby";
import { useEntryProfile } from "@/hooks/room-entry/use-entry-profile";
import { joinRoom } from "@/lib/api/rooms";
import type { BannerError } from "@/lib/room-entry/banner-error";
import { type JoinScreenError, mapJoinError } from "@/lib/room-entry/join-errors";
import { isInvitationCode } from "@/lib/room-entry/join-search";
import { ROOM_CODE_LENGTH } from "@/lib/room-entry/limits";

export const useJoinRoomForm = (initialCode: string | undefined) => {
    const enterLobby = useEnterLobby();
    const profile = useEntryProfile();
    const isInvitation = isInvitationCode(initialCode);
    const [roomCode, setRoomCode] = useState(initialCode ?? "");
    const [bannerError, setBannerError] = useState<BannerError | null>(null);
    const [codeInvalid, setCodeInvalid] = useState(false);
    const [pseudoError, setPseudoError] = useState<string | null>(null);
    const [screenError, setScreenError] = useState<JoinScreenError | null>(null);

    const { trimmedPseudo, color, micTested, setPseudo } = profile;
    const canSubmit = trimmedPseudo.length > 0 && roomCode.length === ROOM_CODE_LENGTH && micTested;

    const joinMutation = useMutation({
        mutationFn: ({ code, nickname }: { code: string; nickname: string }) =>
            joinRoom(code, nickname, color),
        onSuccess: (admission) => enterLobby(admission, { pseudo: trimmedPseudo, color }),
        onError: (error) => {
            const outcome = mapJoinError(error, isInvitation);
            switch (outcome.kind) {
                case "banner":
                    setBannerError(outcome.banner);
                    setCodeInvalid(outcome.codeInvalid);
                    break;
                case "pseudo":
                    setPseudoError(outcome.message);
                    break;
                case "screen":
                    setScreenError(outcome.screen);
                    break;
            }
        },
    });

    const handleRoomCodeChange = (value: string) => {
        setRoomCode(value);
        setBannerError(null);
        setCodeInvalid(false);
    };

    const handlePseudoChange = (value: string) => {
        setPseudo(value);
        setPseudoError(null);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit || joinMutation.isPending) return;

        setBannerError(null);
        setPseudoError(null);
        setCodeInvalid(false);
        joinMutation.mutate({ code: roomCode, nickname: trimmedPseudo });
    };

    return {
        ...profile,
        isInvitation,
        roomCode,
        bannerError,
        codeInvalid,
        pseudoError,
        screenError,
        canSubmit,
        pending: joinMutation.isPending,
        handleRoomCodeChange,
        handlePseudoChange,
        handleSubmit,
    };
};

export type JoinRoomForm = ReturnType<typeof useJoinRoomForm>;

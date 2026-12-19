import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useEnterLobby } from "@/hooks/room-entry/use-enter-lobby";
import { useEntryProfile } from "@/hooks/room-entry/use-entry-profile";
import { fetchRoomPreview, joinRoom, type RoomPreview } from "@/lib/api/rooms";
import { firstFreeColor, type PlayerColorId } from "@/lib/player-colors";
import type { BannerError } from "@/lib/room-entry/banner-error";
import {
    type JoinScreenError,
    LOCKED_PSEUDO_TAKEN_BANNER,
    mapJoinError,
} from "@/lib/room-entry/join-errors";
import { isInvitationCode } from "@/lib/room-entry/join-search";
import {
    isNicknameTaken,
    type JoinStep,
    NICKNAME_TAKEN_MESSAGE,
    previousJoinStep,
    takenColorsOf,
} from "@/lib/room-entry/join-steps";
import { ROOM_CODE_LENGTH } from "@/lib/room-entry/limits";

export const useJoinRoomForm = (initialCode: string | undefined) => {
    const enterLobby = useEnterLobby();
    const profile = useEntryProfile();
    const isInvitation = isInvitationCode(initialCode);
    const [step, setStep] = useState<JoinStep>("code");
    const [roomCode, setRoomCode] = useState(initialCode ?? "");
    const [preview, setPreview] = useState<RoomPreview | null>(null);
    const [bannerError, setBannerError] = useState<BannerError | null>(null);
    const [codeInvalid, setCodeInvalid] = useState(false);
    const [pseudoError, setPseudoError] = useState<string | null>(null);
    const [colorError, setColorError] = useState<string | null>(null);
    const [screenError, setScreenError] = useState<JoinScreenError | null>(null);
    const invitationChecked = useRef(false);

    const { trimmedPseudo, color, setColor, micTested, setPseudo, pseudoLocked } = profile;
    const takenColors = takenColorsOf(preview);

    const showError = (error: unknown) => {
        const outcome = mapJoinError(error, isInvitation, pseudoLocked);
        switch (outcome.kind) {
            case "banner":
                setBannerError(outcome.banner);
                setCodeInvalid(outcome.codeInvalid);
                if (outcome.codeInvalid) setStep("code");
                break;
            case "pseudo":
                setPseudoError(outcome.message);
                setStep("profile");
                break;
            case "color":
                setColorError(outcome.message);
                setStep("profile");
                checkRoom(roomCode);
                break;
            case "screen":
                setScreenError(outcome.screen);
                break;
        }
    };

    const { mutate: checkRoom, isPending: checking } = useMutation({
        mutationFn: (code: string) => fetchRoomPreview(code),
        onSuccess: (room) => {
            const taken = takenColorsOf(room);
            setPreview(room);
            if (taken.includes(color)) setColor(firstFreeColor(taken));
            setStep((current) => (current === "code" ? "profile" : current));
        },
        onError: showError,
    });

    const { mutate: join, isPending: joining } = useMutation({
        mutationFn: () => joinRoom(roomCode, trimmedPseudo, color),
        onSuccess: (admission) => enterLobby(admission, { pseudo: trimmedPseudo, color }),
        onError: showError,
    });

    useEffect(() => {
        if (!isInvitation || invitationChecked.current) return;
        invitationChecked.current = true;
        checkRoom(roomCode);
    }, [isInvitation, checkRoom, roomCode]);

    const canContinue = {
        code: roomCode.length === ROOM_CODE_LENGTH,
        profile: trimmedPseudo.length > 0 && !takenColors.includes(color),
        mic: micTested,
    }[step];
    const pending = step === "mic" ? joining : checking;

    const handleRoomCodeChange = (value: string) => {
        setRoomCode(value);
        setBannerError(null);
        setCodeInvalid(false);
    };

    const handlePseudoChange = (value: string) => {
        setPseudo(value);
        setPseudoError(null);
    };

    const handleColorChange = (value: PlayerColorId) => {
        setColor(value);
        setColorError(null);
    };

    const goTo = (next: JoinStep) => {
        setBannerError(null);
        setStep(next);
    };

    const previousStep = previousJoinStep(step, isInvitation);
    const goBack = () => {
        if (previousStep) goTo(previousStep);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!canContinue || pending) return;

        setBannerError(null);
        if (step === "code") {
            setCodeInvalid(false);
            checkRoom(roomCode);
        } else if (step === "profile") {
            if (!isNicknameTaken(preview, trimmedPseudo)) goTo("mic");
            else if (pseudoLocked) setBannerError(LOCKED_PSEUDO_TAKEN_BANNER);
            else setPseudoError(NICKNAME_TAKEN_MESSAGE);
        } else {
            join();
        }
    };

    const retry = () => {
        setScreenError(null);
        checkRoom(roomCode);
    };

    return {
        ...profile,
        isInvitation,
        step,
        roomCode,
        preview,
        takenColors,
        bannerError,
        codeInvalid,
        pseudoError,
        colorError,
        screenError,
        canContinue,
        canGoBack: previousStep !== null,
        pending,
        handleRoomCodeChange,
        handlePseudoChange,
        handleColorChange,
        handleSubmit,
        goBack,
        retry,
    };
};

export type JoinRoomForm = ReturnType<typeof useJoinRoomForm>;

import { type RefObject, useCallback, useRef } from "react";
import { TakeUploadError, uploadTake } from "@/lib/api/takes";
import { isSubmissionRefusal } from "@/lib/lobby/error-messages";
import { imitatingRoundId } from "@/lib/lobby/round-view";
import { errorReporter } from "@/lib/sentry";
import { imitationSubmittedMessage } from "@/lib/take/imitation-features";
import type { TakeAudio } from "@/lib/take/take-recorder";
import { type PendingTakeUpload, trackTakeUpload, waitForTakeUpload } from "@/lib/take/take-upload";
import type { ErrorCode, PhaseChange, SoundFeatures } from "@/lib/ws/protocol";
import type { LobbyConnection } from "./lobby-connection";

type ImitationSubmitterOptions = {
    roomCode: string;
    sessionToken: string | undefined;
    selfId: string;
    gameRef: RefObject<PhaseChange | null>;
} & Pick<LobbyConnection, "send" | "serverNow">;

export function useImitationSubmitter({
    roomCode,
    sessionToken,
    selfId,
    gameRef,
    send,
    serverNow,
}: ImitationSubmitterOptions) {
    const submittedRoundRef = useRef<string | null>(null);
    const pendingRef = useRef<{ roundId: string; features: SoundFeatures } | null>(null);
    const takeUploadRef = useRef<PendingTakeUpload | null>(null);

    const uploadTakeAudio = useCallback(
        (audio: TakeAudio) => {
            const roundId = imitatingRoundId(gameRef.current, selfId);
            if (!roundId || !sessionToken) return;
            const upload = uploadTake({ code: roomCode, roundId, sessionToken, audio }).catch(
                (error: unknown) => {
                    errorReporter.warn("Take audio not uploaded", {
                        roundId,
                        code: error instanceof TakeUploadError ? error.code : "UNKNOWN",
                    });
                },
            );
            takeUploadRef.current = trackTakeUpload(roundId, upload);
        },
        [gameRef, roomCode, sessionToken, selfId],
    );

    // `send` réussit aussi sur une connexion morte pas encore détectée : les features restent donc
    // gardées après l'envoi. Le back ignore une seconde soumission du même joueur.
    const sendPending = useCallback(() => {
        const pending = pendingRef.current;
        if (!pending || imitatingRoundId(gameRef.current, selfId) !== pending.roundId) return true;
        if (!send(imitationSubmittedMessage(pending.roundId, pending.features))) return false;
        submittedRoundRef.current = pending.roundId;
        return true;
    }, [gameRef, selfId, send]);

    const submitImitation = useCallback(
        async (features: SoundFeatures) => {
            const roundId = imitatingRoundId(gameRef.current, selfId);
            if (!roundId) return;
            await waitForTakeUpload(
                takeUploadRef.current,
                roundId,
                gameRef.current?.deadline ?? null,
                serverNow,
            );
            if (imitatingRoundId(gameRef.current, selfId) !== roundId) {
                errorReporter.warn("Imitation not sent: phase over", { roundId });
                return;
            }
            pendingRef.current = { roundId, features };
            if (!sendPending()) {
                errorReporter.warn("Imitation not sent: connection closed", { roundId });
            }
        },
        [gameRef, selfId, sendPending, serverNow],
    );

    const reset = useCallback(() => {
        submittedRoundRef.current = null;
        pendingRef.current = null;
        takeUploadRef.current = null;
    }, []);

    const handleRefusal = useCallback((code: ErrorCode) => {
        const roundId = submittedRoundRef.current;
        if (!roundId || !isSubmissionRefusal(code)) return false;
        submittedRoundRef.current = null;
        errorReporter.warn("Imitation refused", { roundId, code });
        return true;
    }, []);

    return { uploadTakeAudio, submitImitation, resendImitation: sendPending, reset, handleRefusal };
}

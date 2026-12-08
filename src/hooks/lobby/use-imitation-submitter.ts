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
    gameRef: RefObject<PhaseChange | null>;
} & Pick<LobbyConnection, "send" | "serverNow">;

export function useImitationSubmitter({
    roomCode,
    sessionToken,
    gameRef,
    send,
    serverNow,
}: ImitationSubmitterOptions) {
    const submittedRoundRef = useRef<string | null>(null);
    const takeUploadRef = useRef<PendingTakeUpload | null>(null);

    const uploadTakeAudio = useCallback(
        (audio: TakeAudio) => {
            const roundId = imitatingRoundId(gameRef.current);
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
        [gameRef, roomCode, sessionToken],
    );

    const submitImitation = useCallback(
        async (features: SoundFeatures) => {
            const roundId = imitatingRoundId(gameRef.current);
            if (!roundId) return;
            await waitForTakeUpload(
                takeUploadRef.current,
                roundId,
                gameRef.current?.deadline ?? null,
                serverNow,
            );
            if (imitatingRoundId(gameRef.current) !== roundId) {
                errorReporter.warn("Imitation not sent: phase over", { roundId });
                return;
            }
            if (!send(imitationSubmittedMessage(roundId, features))) {
                errorReporter.warn("Imitation not sent: connection closed", { roundId });
                return;
            }
            submittedRoundRef.current = roundId;
        },
        [gameRef, send, serverNow],
    );

    const reset = useCallback(() => {
        submittedRoundRef.current = null;
        takeUploadRef.current = null;
    }, []);

    const handleRefusal = useCallback((code: ErrorCode) => {
        const roundId = submittedRoundRef.current;
        if (!roundId || !isSubmissionRefusal(code)) return false;
        submittedRoundRef.current = null;
        errorReporter.warn("Imitation refused", { roundId, code });
        return true;
    }, []);

    return { uploadTakeAudio, submitImitation, reset, handleRefusal };
}

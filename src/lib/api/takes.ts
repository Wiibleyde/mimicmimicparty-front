import type { TakeAudio } from "@/lib/take/take-recorder";
import { ApiError, requestApi } from "./api-request";

export type TakeUpload = {
    code: string;
    roundId: string;
    sessionToken: string;
    audio: TakeAudio;
};

export class TakeUploadError extends ApiError {}

const SERVER_BUSY_RETRIES = 2;
const SERVER_BUSY_RETRY_MS = 300;

const postTake = ({ code, roundId, sessionToken, audio }: TakeUpload) =>
    requestApi<{ url?: unknown }>(
        `/rooms/${code}/rounds/${roundId}/take`,
        {
            method: "POST",
            credentials: "same-origin",
            headers: { Authorization: `Bearer ${sessionToken}`, "Content-Type": audio.mimeType },
            body: audio.blob,
        },
        TakeUploadError,
    );

export async function uploadTake(upload: TakeUpload): Promise<string> {
    for (let attempt = 0; ; attempt++) {
        try {
            const body = await postTake(upload);
            if (typeof body?.url === "string") return body.url;
            throw new TakeUploadError("INVALID_RESPONSE", "Réponse du serveur illisible.");
        } catch (error) {
            const busy = error instanceof TakeUploadError && error.code === "SERVER_BUSY";
            if (!busy || attempt >= SERVER_BUSY_RETRIES) throw error;
            await new Promise((resolve) => setTimeout(resolve, SERVER_BUSY_RETRY_MS));
        }
    }
}

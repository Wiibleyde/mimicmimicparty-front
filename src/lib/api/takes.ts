import type { TakeAudio } from "@/lib/take-recorder";
import { apiUrl } from "./url";

export type TakeUpload = {
    code: string;
    roundId: string;
    sessionToken: string;
    audio: TakeAudio;
};

export class TakeUploadError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "TakeUploadError";
        this.code = code;
    }
}

const SERVER_BUSY_RETRIES = 2;
const SERVER_BUSY_RETRY_MS = 300;

const postTake = async ({ code, roundId, sessionToken, audio }: TakeUpload) => {
    try {
        return await fetch(apiUrl(`/rooms/${code}/rounds/${roundId}/take`), {
            method: "POST",
            headers: { Authorization: `Bearer ${sessionToken}`, "Content-Type": audio.mimeType },
            body: audio.blob,
        });
    } catch {
        throw new TakeUploadError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }
};

/** Envoie l'audio brut d'une prise, renvoie le chemin de son MP3 sur l'API. */
export async function uploadTake(upload: TakeUpload): Promise<string> {
    for (let attempt = 0; ; attempt++) {
        const response = await postTake(upload);
        const body = await response.json().catch(() => null);
        if (response.ok) return body.url;
        const code: string = body?.error?.code ?? `HTTP_${response.status}`;
        if (code === "SERVER_BUSY" && attempt < SERVER_BUSY_RETRIES) {
            await new Promise((resolve) => setTimeout(resolve, SERVER_BUSY_RETRY_MS));
            continue;
        }
        throw new TakeUploadError(code, body?.error?.message ?? response.statusText);
    }
}

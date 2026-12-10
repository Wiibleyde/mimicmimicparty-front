import { apiUrl } from "./url";

const NETWORK_ERROR_MESSAGE = "Impossible de joindre le serveur.";

export async function fetchAdminAudio(audioUrl: string, unavailableMessage: string): Promise<Blob> {
    let response: Response;
    try {
        response = await fetch(apiUrl(audioUrl), { credentials: "include" });
    } catch {
        throw new Error(NETWORK_ERROR_MESSAGE);
    }
    if (!response.ok) throw new Error(unavailableMessage);
    return response.blob();
}

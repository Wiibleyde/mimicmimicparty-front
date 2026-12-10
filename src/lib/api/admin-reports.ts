import { requestAdmin } from "./admin-request";
import { apiUrl } from "./url";

export type ReportReason = "OFFENSIVE_AUDIO" | "OFFENSIVE_NAME" | "CHEATING" | "OTHER";

export type AdminReport = {
    id: string;
    reporterNickname: string;
    targetType: "PLAYER" | "SOUND";
    reportedUserId: string | null;
    reportedNickname: string | null;
    soundId: string | null;
    roomCode: string;
    roundId: string | null;
    reason: ReportReason;
    comment: string | null;
    createdAt: string;
    audioUrl: string | null;
};

type ReportPage = {
    items: AdminReport[];
    total: number;
    page: number;
    pageSize: number;
};

const REPORTS_PAGE_SIZE = 100;
const NETWORK_ERROR_MESSAGE = "Impossible de joindre le serveur.";
const AUDIO_UNAVAILABLE_MESSAGE = "Imitation indisponible.";

const listOpenReportsPage = (page: number) =>
    requestAdmin<ReportPage>(
        `/admin/reports?${new URLSearchParams({
            status: "OPEN",
            page: String(page),
            pageSize: String(REPORTS_PAGE_SIZE),
        })}`,
    );

export async function listAllOpenReports(): Promise<AdminReport[]> {
    const first = await listOpenReportsPage(1);
    const pageCount = Math.ceil(first.total / first.pageSize);
    const others = await Promise.all(
        Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
            listOpenReportsPage(index + 2),
        ),
    );
    return [first, ...others].flatMap((page) => page.items);
}

export const soundPlaybackUrl = (soundId: string) => apiUrl(`/sounds/${soundId}/playback.mp3`);

export async function fetchReportAudio(audioUrl: string): Promise<Blob> {
    let response: Response;
    try {
        response = await fetch(apiUrl(audioUrl), { credentials: "include" });
    } catch {
        throw new Error(NETWORK_ERROR_MESSAGE);
    }
    if (!response.ok) throw new Error(AUDIO_UNAVAILABLE_MESSAGE);
    return response.blob();
}

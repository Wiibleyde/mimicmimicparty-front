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

export type ReportPage = {
    items: AdminReport[];
    total: number;
    page: number;
    pageSize: number;
};

const REPORTS_PAGE_SIZE = 100;

export const listOpenReports = (page: number) =>
    requestAdmin<ReportPage>(
        `/admin/reports?${new URLSearchParams({
            status: "OPEN",
            page: String(page),
            pageSize: String(REPORTS_PAGE_SIZE),
        })}`,
    );

export async function fetchReportAudio(audioUrl: string): Promise<Blob> {
    const response = await fetch(apiUrl(audioUrl), { credentials: "include" });
    if (!response.ok) throw new Error("Imitation indisponible.");
    return response.blob();
}

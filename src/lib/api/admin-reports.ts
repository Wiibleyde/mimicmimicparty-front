import { requestApi } from "./api-request";
import { fetchAllPages } from "./fetch-all-pages";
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
    camera: boolean;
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

const listOpenReportsPage = (page: number) =>
    requestApi<ReportPage>(
        `/admin/reports?${new URLSearchParams({
            status: "OPEN",
            page: String(page),
            pageSize: String(REPORTS_PAGE_SIZE),
        })}`,
    );

export const listAllOpenReports = () => fetchAllPages(listOpenReportsPage);

export const REPORT_AUDIO_UNAVAILABLE_MESSAGE = "Imitation indisponible.";

export const soundPlaybackUrl = (soundId: string) => apiUrl(`/sounds/${soundId}/playback.mp3`);

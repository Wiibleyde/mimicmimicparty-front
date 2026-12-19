import type { AdminReport, ReportReason } from "@/lib/api/admin-reports";

export type ReportGroup = {
    key: string;
    targetType: AdminReport["targetType"];
    label: string;
    typeLabel: string;
    roomCodes: string[];
    roundId: string | null;
    soundId: string | null;
    audioUrl: string | null;
    reports: AdminReport[];
};

const SOUND_ID_PREVIEW_LENGTH = 8;

export const REASON_LABELS: Record<ReportReason, string> = {
    OFFENSIVE_AUDIO: "Audio offensant",
    OFFENSIVE_NAME: "Pseudo offensant",
    CHEATING: "Triche",
    OTHER: "Autre",
};

const groupKey = (report: AdminReport) =>
    report.targetType === "SOUND"
        ? `sound|${report.soundId}`
        : `player|${report.reportedUserId ?? `${report.roomCode}:${report.reportedNickname}`}|${report.camera ? "camera" : (report.roundId ?? "")}`;

const groupLabel = (report: AdminReport) =>
    report.targetType === "SOUND"
        ? `Son ${report.soundId?.slice(0, SOUND_ID_PREVIEW_LENGTH) ?? "inconnu"}`
        : (report.reportedNickname ?? "Joueur inconnu");

const groupTypeLabel = (report: AdminReport) => {
    if (report.targetType === "SOUND") return "Son";
    if (report.camera) return "Caméra";
    return report.roundId ? "Imitation" : "Joueur";
};

const byCreatedAt = (a: AdminReport, b: AdminReport) => a.createdAt.localeCompare(b.createdAt);

export function groupReports(reports: readonly AdminReport[]): ReportGroup[] {
    const groups = new Map<string, ReportGroup>();
    for (const report of [...reports].sort(byCreatedAt)) {
        const key = groupKey(report);
        const group = groups.get(key) ?? {
            key,
            targetType: report.targetType,
            label: groupLabel(report),
            typeLabel: groupTypeLabel(report),
            roomCodes: [],
            roundId: report.roundId,
            soundId: report.soundId,
            audioUrl: null,
            reports: [],
        };
        group.reports.push(report);
        if (!group.roomCodes.includes(report.roomCode)) group.roomCodes.push(report.roomCode);
        group.audioUrl ??= report.audioUrl;
        groups.set(key, group);
    }
    return [...groups.values()].sort(
        (a, b) => b.reports.length - a.reports.length || byCreatedAt(a.reports[0], b.reports[0]),
    );
}

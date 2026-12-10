import AdminAudio from "@/components/custom/admin/admin-audio";
import AdminAudioPlayer from "@/components/custom/admin/admin-audio-player";
import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { REASON_LABELS, type ReportGroup } from "@/lib/admin/report-groups";
import { REPORT_AUDIO_UNAVAILABLE_MESSAGE, soundPlaybackUrl } from "@/lib/api/admin-reports";
import { cn } from "@/lib/utils";

const dateLabel = (iso: string) =>
    new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });

const AdminReportPlayback = ({ group }: { group: ReportGroup }) => {
    if (group.soundId) {
        return <AdminAudioPlayer src={soundPlaybackUrl(group.soundId)} label="Son signalé" />;
    }
    if (group.audioUrl)
        return (
            <AdminAudio
                audioUrl={group.audioUrl}
                label="Imitation signalée"
                loadingLabel="Chargement de l'imitation..."
                unavailableMessage={REPORT_AUDIO_UNAVAILABLE_MESSAGE}
            />
        );
    return <p className="text-sm text-muted-foreground">Aucune imitation conservée.</p>;
};

const AdminReportDetail = ({ group }: { group: ReportGroup }) => (
    <section
        aria-label={`Signalements sur ${group.label}`}
        className={cn(adminPanelClassName, "flex flex-col gap-3 p-5")}
    >
        <h2 className="font-grotesque text-xl font-bold">{group.label}</h2>
        {group.roundId && (
            <p className="truncate text-sm">
                <span className={adminLabelClassName}>Manche </span>
                <span className="font-mono">{group.roundId}</span>
            </p>
        )}
        <AdminReportPlayback group={group} />
        <h3 className={adminLabelClassName}>Signalé par</h3>
        <ul className="flex flex-col gap-2">
            {group.reports.map((report) => (
                <li
                    key={report.id}
                    className="flex flex-col gap-1 rounded-base border-2 border-border bg-background p-3 text-sm"
                >
                    <span className="flex flex-wrap justify-between gap-2">
                        <span className="font-bold">{report.reporterNickname}</span>
                        <time dateTime={report.createdAt} className="text-muted-foreground">
                            {dateLabel(report.createdAt)}
                        </time>
                    </span>
                    <span>
                        {REASON_LABELS[report.reason]} · salle{" "}
                        <span className="font-mono">{report.roomCode}</span>
                    </span>
                    {report.comment && <span className="italic">{report.comment}</span>}
                </li>
            ))}
        </ul>
    </section>
);

export default AdminReportDetail;

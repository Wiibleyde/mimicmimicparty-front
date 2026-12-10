import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { REASON_LABELS, type ReportGroup } from "@/lib/admin/report-groups";
import { cn } from "@/lib/utils";
import AdminReportAudio from "./admin-report-audio";

const dateLabel = (iso: string) =>
    new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });

const AdminReportDetail = ({ group }: { group: ReportGroup }) => (
    <section
        aria-label={`Signalements sur ${group.label}`}
        className={cn(adminPanelClassName, "flex flex-col gap-3 p-5")}
    >
        <h2 className="font-grotesque text-xl font-bold">{group.label}</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className={adminLabelClassName}>Salle</dt>
            <dd className="font-mono">{group.roomCode}</dd>
            {group.roundId && (
                <>
                    <dt className={adminLabelClassName}>Manche</dt>
                    <dd className="truncate font-mono">{group.roundId}</dd>
                </>
            )}
        </dl>
        {group.audioUrl ? (
            <AdminReportAudio audioUrl={group.audioUrl} />
        ) : (
            <p className="text-sm text-muted-foreground">Aucune imitation conservée.</p>
        )}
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
                    <span>{REASON_LABELS[report.reason]}</span>
                    {report.comment && <span className="italic">{report.comment}</span>}
                </li>
            ))}
        </ul>
    </section>
);

export default AdminReportDetail;

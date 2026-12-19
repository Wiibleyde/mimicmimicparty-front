import AdminTableShell from "@/components/custom/admin/admin-table-shell";
import { Badge } from "@/components/ui/badge";
import type { ReportGroup } from "@/lib/admin/report-groups";
import { cn } from "@/lib/utils";

const COLUMNS = ["Cible", "Type", "Salle", "Signalements"];

type AdminReportGroupsTableProps = {
    groups: readonly ReportGroup[];
    selectedKey: string | null;
    onSelect: (key: string) => void;
};

const AdminReportGroupsTable = ({ groups, selectedKey, onSelect }: AdminReportGroupsTableProps) => (
    <AdminTableShell
        columns={COLUMNS}
        emptyLabel="Aucun signalement ouvert."
        empty={groups.length === 0}
    >
        {groups.map((group) => (
            <tr
                key={group.key}
                className={cn(
                    "border-b-2 border-border last:border-b-0",
                    group.key === selectedKey && "bg-chart-2",
                )}
            >
                <td className="px-4 py-3 font-bold">
                    <button
                        type="button"
                        className="text-left"
                        aria-pressed={group.key === selectedKey}
                        onClick={() => onSelect(group.key)}
                    >
                        {group.label}
                    </button>
                </td>
                <td className="px-4 py-3">{group.typeLabel}</td>
                <td className="px-4 py-3 font-mono">
                    {group.roomCodes.length > 1
                        ? `${group.roomCodes.length} salles`
                        : group.roomCodes[0]}
                </td>
                <td className="px-4 py-3">
                    <Badge className="bg-main">{group.reports.length}</Badge>
                </td>
            </tr>
        ))}
    </AdminTableShell>
);

export default AdminReportGroupsTable;

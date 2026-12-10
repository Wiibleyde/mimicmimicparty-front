import { useMemo, useState } from "react";
import PageTitle from "@/components/custom/page-title";
import { useOpenReports } from "@/hooks/admin/use-admin-reports";
import { groupReports } from "@/lib/admin/report-groups";
import AdminReportDetail from "./admin-report-detail";
import AdminReportGroupsTable from "./admin-report-groups-table";

const AdminReportsPage = () => {
    const { data: reports, isPending, error } = useOpenReports();
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const groups = useMemo(() => groupReports(reports ?? []), [reports]);
    const selected = groups.find((group) => group.key === selectedKey) ?? null;
    const total = reports?.length ?? 0;

    return (
        <>
            <PageTitle>Signalements</PageTitle>
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error.message}
                </p>
            )}
            {isPending && <p className="text-muted-foreground">Chargement...</p>}
            {reports && (
                <div className="flex flex-col items-start gap-6 xl:flex-row">
                    <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
                        <AdminReportGroupsTable
                            groups={groups}
                            selectedKey={selectedKey}
                            onSelect={setSelectedKey}
                        />
                        <p className="text-sm text-muted-foreground">
                            {total} {total > 1 ? "signalements ouverts" : "signalement ouvert"}
                        </p>
                    </div>
                    {selected && (
                        <div className="w-full xl:w-96 xl:shrink-0">
                            <AdminReportDetail key={selected.key} group={selected} />
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default AdminReportsPage;

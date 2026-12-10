import { useMemo, useState } from "react";
import AdminPager from "@/components/custom/admin/admin-pager";
import PageTitle from "@/components/custom/page-title";
import { useOpenReports } from "@/hooks/admin/use-admin-reports";
import { groupReports } from "@/lib/admin/report-groups";
import { cn } from "@/lib/utils";
import AdminReportDetail from "./admin-report-detail";
import AdminReportGroupsTable from "./admin-report-groups-table";

const AdminReportsPage = () => {
    const [pageNumber, setPageNumber] = useState(1);
    const { data: page, isPending, isPlaceholderData, error } = useOpenReports(pageNumber);
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const groups = useMemo(() => groupReports(page?.items ?? []), [page]);
    const selected = groups.find((group) => group.key === selectedKey) ?? null;

    return (
        <>
            <PageTitle>Signalements</PageTitle>
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error.message}
                </p>
            )}
            {isPending ? (
                <p className="text-muted-foreground">Chargement...</p>
            ) : (
                <div className="flex flex-col items-start gap-6 xl:flex-row">
                    <div
                        aria-busy={isPlaceholderData}
                        className={cn(
                            "flex w-full min-w-0 flex-1 flex-col gap-3",
                            isPlaceholderData && "opacity-50",
                        )}
                    >
                        <AdminReportGroupsTable
                            groups={groups}
                            selectedKey={selectedKey}
                            onSelect={setSelectedKey}
                        />
                        {page && (
                            <AdminPager
                                page={page.page}
                                pageSize={page.pageSize}
                                total={page.total}
                                totalLabel={`${page.total} ${page.total > 1 ? "signalements ouverts" : "signalement ouvert"}`}
                                onChange={setPageNumber}
                            />
                        )}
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

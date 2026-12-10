import { useEffect, useState } from "react";
import AdminPager from "@/components/custom/admin/admin-pager";
import PageTitle from "@/components/custom/page-title";
import { useAdminSubmissions } from "@/hooks/admin/use-admin-submissions";
import { pageCount } from "@/lib/admin/pagination";
import {
    DEFAULT_SUBMISSION_FILTER,
    type SubmissionFilter,
    type SubmissionOrder,
    sortSubmissions,
    submissionQuery,
} from "@/lib/admin/submission-filter";
import { cn } from "@/lib/utils";
import AdminSubmissionFilters from "./admin-submission-filters";
import AdminSubmissionPanel from "./admin-submission-panel";
import AdminSubmissionsTable from "./admin-submissions-table";

const AdminSubmissionsPage = () => {
    const [filter, setFilter] = useState<SubmissionFilter>(DEFAULT_SUBMISSION_FILTER);
    const [order, setOrder] = useState<SubmissionOrder>("oldest");
    const [pageNumber, setPageNumber] = useState(1);
    const { page, pending, refreshing, error, accept, decline } = useAdminSubmissions(
        submissionQuery(filter, pageNumber),
    );
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const submissions = sortSubmissions(page?.items ?? [], order);
    const selected = submissions.find((submission) => submission.id === selectedId) ?? null;

    useEffect(() => {
        if (page && page.items.length === 0 && page.page > 1) setPageNumber(pageCount(page));
    }, [page]);

    const changeFilter = (next: SubmissionFilter) => {
        setFilter(next);
        setPageNumber(1);
    };

    return (
        <>
            <PageTitle>File de modération</PageTitle>
            <AdminSubmissionFilters
                filter={filter}
                order={order}
                onFilter={changeFilter}
                onOrder={setOrder}
            />
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error.message}
                </p>
            )}
            {pending ? (
                <p className="text-muted-foreground">Chargement...</p>
            ) : (
                <div className="flex flex-col items-start gap-6 xl:flex-row">
                    <div
                        aria-busy={refreshing}
                        className={cn(
                            "flex w-full min-w-0 flex-1 flex-col gap-3",
                            refreshing && "opacity-50",
                        )}
                    >
                        <AdminSubmissionsTable
                            submissions={submissions}
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                        />
                        {page && (
                            <AdminPager
                                page={page.page}
                                pageSize={page.pageSize}
                                total={page.total}
                                totalLabel={`${page.total} ${page.total > 1 ? "propositions" : "proposition"}`}
                                onChange={setPageNumber}
                            />
                        )}
                    </div>
                    {selected && (
                        <div className="w-full xl:w-96 xl:shrink-0">
                            <AdminSubmissionPanel
                                key={selected.id}
                                submission={selected}
                                accept={accept}
                                decline={decline}
                            />
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default AdminSubmissionsPage;

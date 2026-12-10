import { useState } from "react";
import AdminListLayout from "@/components/custom/admin/admin-list-layout";
import AdminPager from "@/components/custom/admin/admin-pager";
import PageTitle from "@/components/custom/page-title";
import { useAdminSubmissions } from "@/hooks/admin/use-admin-submissions";
import { usePageClamp } from "@/hooks/admin/use-page-clamp";
import { useSubmissionRuns } from "@/hooks/admin/use-submission-runs";
import {
    DEFAULT_SUBMISSION_FILTER,
    type SubmissionFilter,
    type SubmissionOrder,
    sortSubmissions,
    submissionQuery,
} from "@/lib/admin/submission-filter";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import AdminSubmissionFilters from "./admin-submission-filters";
import AdminSubmissionPanel from "./admin-submission-panel";
import AdminSubmissionsTable from "./admin-submissions-table";

const AdminSubmissionsPage = () => {
    const [filter, setFilter] = useState<SubmissionFilter>(DEFAULT_SUBMISSION_FILTER);
    const [order, setOrder] = useState<SubmissionOrder>("oldest");
    const [pageNumber, setPageNumber] = useState(1);
    const { page, pending, refreshing, error } = useAdminSubmissions(
        submissionQuery(filter, pageNumber),
    );
    const [chosen, setChosen] = useState<AdminSubmission | null>(null);
    const submissions = sortSubmissions(page?.items ?? [], order);
    const { latest } = useSubmissionRuns(chosen?.id);
    const failedAfterLeaving = latest?.status === "error" ? chosen : null;
    const listed = submissions.find((submission) => submission.id === chosen?.id);
    const selected = listed ?? failedAfterLeaving;

    usePageClamp(page, setPageNumber);

    const changePage = (next: number) => {
        setPageNumber(next);
        setChosen(null);
    };

    const changeFilter = (next: SubmissionFilter) => {
        setFilter(next);
        changePage(1);
    };

    return (
        <>
            <PageTitle>File de modération</PageTitle>
            <AdminSubmissionFilters
                filter={filter}
                order={order}
                onFilter={changeFilter}
                onReverse={() => setOrder(order === "oldest" ? "newest" : "oldest")}
            />
            <AdminListLayout
                error={error}
                pending={pending}
                refreshing={refreshing}
                panelClassName="xl:w-96"
                table={
                    <AdminSubmissionsTable
                        submissions={submissions}
                        selectedId={selected?.id ?? null}
                        onSelect={(id) =>
                            setChosen(
                                submissions.find((submission) => submission.id === id) ?? null,
                            )
                        }
                    />
                }
                pager={
                    page && (
                        <AdminPager
                            page={page.page}
                            pageSize={page.pageSize}
                            total={page.total}
                            totalLabel={`${page.total} ${page.total > 1 ? "propositions" : "proposition"}`}
                            onChange={changePage}
                        />
                    )
                }
                panel={
                    selected && (
                        <AdminSubmissionPanel
                            key={selected.id}
                            submission={selected}
                            decidable={listed !== undefined}
                        />
                    )
                }
            />
        </>
    );
};

export default AdminSubmissionsPage;

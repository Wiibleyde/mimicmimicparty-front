import { useState } from "react";
import AdminListLayout from "@/components/custom/admin/admin-list-layout";
import AdminPager from "@/components/custom/admin/admin-pager";
import PageTitle from "@/components/custom/page-title";
import { useAdminSubmissions } from "@/hooks/admin/use-admin-submissions";
import { usePageClamp } from "@/hooks/admin/use-page-clamp";
import {
    DEFAULT_SUBMISSION_FILTER,
    type SubmissionFilter,
    type SubmissionOrder,
    sortSubmissions,
    submissionQuery,
} from "@/lib/admin/submission-filter";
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
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const submissions = sortSubmissions(page?.items ?? [], order);
    const selected = submissions.find((submission) => submission.id === selectedId) ?? null;

    usePageClamp(page, setPageNumber);

    const changeFilter = (next: SubmissionFilter) => {
        setFilter(next);
        setPageNumber(1);
    };

    return (
        <>
            <PageTitle>File de modération</PageTitle>
            <AdminSubmissionFilters
                filter={filter}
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
                        selectedId={selectedId}
                        onSelect={setSelectedId}
                    />
                }
                pager={
                    page && (
                        <AdminPager
                            page={page.page}
                            pageSize={page.pageSize}
                            total={page.total}
                            totalLabel={`${page.total} ${page.total > 1 ? "propositions" : "proposition"}`}
                            onChange={setPageNumber}
                        />
                    )
                }
                panel={selected && <AdminSubmissionPanel key={selected.id} submission={selected} />}
            />
        </>
    );
};

export default AdminSubmissionsPage;

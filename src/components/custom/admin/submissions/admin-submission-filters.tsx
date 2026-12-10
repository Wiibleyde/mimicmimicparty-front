import { Button } from "@/components/ui/button";
import {
    SUBMISSION_FILTER_LABELS,
    SUBMISSION_FILTERS,
    type SubmissionFilter,
    type SubmissionOrder,
} from "@/lib/admin/submission-filter";

type AdminSubmissionFiltersProps = {
    filter: SubmissionFilter;
    order: SubmissionOrder;
    onFilter: (filter: SubmissionFilter) => void;
    onOrder: (order: SubmissionOrder) => void;
};

const ORDER_LABELS: Record<SubmissionOrder, string> = {
    oldest: "Plus anciennes d'abord",
    newest: "Plus récentes d'abord",
};

const AdminSubmissionFilters = ({
    filter,
    order,
    onFilter,
    onOrder,
}: AdminSubmissionFiltersProps) => (
    <fieldset aria-label="Filtrer les propositions" className="flex flex-wrap items-center gap-2">
        {SUBMISSION_FILTERS.map((value) => (
            <Button
                key={value}
                size="xs"
                variant={value === filter ? "default" : "neutral"}
                aria-pressed={value === filter}
                onClick={() => onFilter(value)}
            >
                {SUBMISSION_FILTER_LABELS[value]}
            </Button>
        ))}
        <Button
            size="xs"
            variant="neutral"
            onClick={() => onOrder(order === "oldest" ? "newest" : "oldest")}
        >
            {ORDER_LABELS[order]}
        </Button>
    </fieldset>
);

export default AdminSubmissionFilters;

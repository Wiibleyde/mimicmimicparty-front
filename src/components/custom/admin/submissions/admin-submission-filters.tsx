import AdminToggleButtons from "@/components/custom/admin/admin-toggle-buttons";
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
    onReverse: () => void;
};

const AdminSubmissionFilters = ({
    filter,
    order,
    onFilter,
    onReverse,
}: AdminSubmissionFiltersProps) => (
    <fieldset aria-label="Filtrer les propositions" className="flex flex-wrap items-center gap-2">
        <AdminToggleButtons
            values={SUBMISSION_FILTERS}
            labels={SUBMISSION_FILTER_LABELS}
            value={filter}
            onChange={onFilter}
        />
        <Button
            size="xs"
            variant={order === "newest" ? "default" : "neutral"}
            aria-pressed={order === "newest"}
            onClick={onReverse}
        >
            Inverser l'ordre de la page
        </Button>
    </fieldset>
);

export default AdminSubmissionFilters;

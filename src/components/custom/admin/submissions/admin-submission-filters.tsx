import { Button } from "@/components/ui/button";
import {
    SUBMISSION_FILTER_LABELS,
    SUBMISSION_FILTERS,
    type SubmissionFilter,
} from "@/lib/admin/submission-filter";

type AdminSubmissionFiltersProps = {
    filter: SubmissionFilter;
    onFilter: (filter: SubmissionFilter) => void;
    onReverse: () => void;
};

const AdminSubmissionFilters = ({ filter, onFilter, onReverse }: AdminSubmissionFiltersProps) => (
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
        <Button size="xs" variant="neutral" onClick={onReverse}>
            Inverser l'ordre de la page
        </Button>
    </fieldset>
);

export default AdminSubmissionFilters;

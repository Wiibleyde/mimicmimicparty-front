import { Button } from "@/components/ui/button";

type AdminToggleButtonsProps<T extends string> = {
    values: readonly T[];
    labels: Record<T, string>;
    value: T;
    onChange: (value: T) => void;
};

const AdminToggleButtons = <T extends string>({
    values,
    labels,
    value,
    onChange,
}: AdminToggleButtonsProps<T>) =>
    values.map((option) => (
        <Button
            key={option}
            type="button"
            size="xs"
            variant={option === value ? "default" : "neutral"}
            aria-pressed={option === value}
            onClick={() => onChange(option)}
        >
            {labels[option]}
        </Button>
    ));

export default AdminToggleButtons;

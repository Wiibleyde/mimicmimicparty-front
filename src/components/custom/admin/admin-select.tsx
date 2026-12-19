import { type ChangeEvent, useId } from "react";
import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Label } from "@/components/ui/label";

type AdminSelectProps = {
    label: string;
    allLabel: string;
    value: string;
    options: readonly { value: string; label: string }[];
    onChange: (value: string) => void;
};

const AdminSelect = ({ label, allLabel, value, options, onChange }: AdminSelectProps) => {
    const id = useId();
    return (
        <div className="flex items-center gap-2">
            <Label htmlFor={id} className={adminLabelClassName}>
                {label}
            </Label>
            <select
                id={id}
                value={value}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value)}
                className="h-9 rounded-base border-2 border-border bg-secondary-background px-3 text-sm"
            >
                <option value="">{allLabel}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default AdminSelect;

import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PackTextFormProps = {
    label: string;
    submitLabel: string;
    maxLength: number;
    initialValue?: string;
    mutation: {
        mutate: (value: string, options: { onSuccess: () => void }) => void;
        isPending: boolean;
        error: Error | null;
    };
};

const PackTextForm = ({
    label,
    submitLabel,
    maxLength,
    initialValue = "",
    mutation,
}: PackTextFormProps) => {
    const id = useId();
    const [value, setValue] = useState(initialValue);
    const trimmed = value.trim();

    const submit = (event: FormEvent) => {
        event.preventDefault();
        mutation.mutate(trimmed, { onSuccess: () => setValue(initialValue ? trimmed : "") });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            <div className="flex gap-3">
                <Input
                    id={id}
                    value={value}
                    maxLength={maxLength}
                    autoComplete="off"
                    aria-invalid={mutation.error !== null || undefined}
                    aria-describedby={`${id}-error`}
                    onChange={(event) => setValue(event.target.value)}
                    className="min-w-0 flex-1"
                />
                <Button
                    type="submit"
                    disabled={!trimmed || trimmed === initialValue || mutation.isPending}
                >
                    {submitLabel}
                </Button>
            </div>
            <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
                {mutation.error?.message}
            </p>
        </form>
    );
};

export default PackTextForm;

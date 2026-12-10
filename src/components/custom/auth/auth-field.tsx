import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type AuthFieldProps = {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: "text" | "email" | "password";
    autoComplete?: string;
    maxLength?: number;
};

const AuthField = ({
    id,
    label,
    value,
    onChange,
    error,
    type = "text",
    autoComplete,
    maxLength,
}: AuthFieldProps) => {
    const invalid = error !== undefined;

    return (
        <div className="flex w-full flex-col gap-1.5">
            <Label
                htmlFor={id}
                className="font-mono text-xs font-bold uppercase leading-[1.3] tracking-[0.12em] text-muted-foreground"
            >
                {label}
            </Label>
            <Input
                id={id}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                autoComplete={autoComplete}
                maxLength={maxLength}
                aria-invalid={invalid || undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                className={cn("h-12 text-base md:h-10", invalid && "border-[3px] border-main")}
            />
            {error && (
                <p id={`${id}-error`} className="text-sm text-main">
                    {error}
                </p>
            )}
        </div>
    );
};

export default AuthField;

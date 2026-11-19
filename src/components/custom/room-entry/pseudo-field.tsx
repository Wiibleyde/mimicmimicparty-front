import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type PseudoFieldProps = {
    value: string;
    onChange: (value: string) => void;
    error?: string | null;
    hint?: string;
    maxLength?: number;
};

const PseudoField = ({ value, onChange, error, hint, maxLength }: PseudoFieldProps) => (
    <div className="flex flex-col gap-2">
        <Label htmlFor="pseudo" className="font-sans text-base font-bold">
            Ton pseudo
        </Label>
        <Input
            id="pseudo"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Ton pseudo"
            maxLength={maxLength}
            className={cn(error && "border-[3px] border-main")}
        />
        {error ? (
            <p className="text-sm font-medium text-main">{error}</p>
        ) : (
            hint && <p className="text-sm text-muted-foreground">{hint}</p>
        )}
    </div>
);

export default PseudoField;

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type PseudoFieldProps = {
    value: string;
    onChange: (value: string) => void;
    error?: string | null;
    hint?: string;
    maxLength?: number;
    locked?: boolean;
};

const PseudoField = ({ value, onChange, error, hint, maxLength, locked }: PseudoFieldProps) => (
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
            readOnly={locked}
            className={cn(error && "border-[3px] border-main", locked && "opacity-70")}
        />
        {error ? (
            <p className="text-sm font-medium text-main">{error}</p>
        ) : (
            (locked || hint) && (
                <p className="text-sm text-muted-foreground">
                    {locked ? "Pseudo de ton compte." : hint}
                </p>
            )
        )}
    </div>
);

export default PseudoField;

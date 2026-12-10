import { Button } from "@/components/ui/button";

type AdvanceMode = "auto" | "manual";

type AdvanceSelectorProps = {
    value: AdvanceMode;
    onChange: (value: AdvanceMode) => void;
    disabled?: boolean;
};

const AdvanceSelector = ({ value, onChange, disabled }: AdvanceSelectorProps) => (
    <div className="flex w-full flex-col items-start gap-3 rounded-base border-2 border-border bg-secondary-background px-4.5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-bold text-base text-foreground">Enchaînement</p>
        <div className="flex w-full items-center gap-3 sm:w-auto">
            <Button
                type="button"
                variant={value === "auto" ? "default" : "neutral"}
                size="sm"
                className="flex-1 sm:flex-none"
                aria-pressed={value === "auto"}
                disabled={disabled}
                onClick={() => onChange("auto")}
            >
                Automatique
            </Button>
            <Button
                type="button"
                variant={value === "manual" ? "default" : "neutral"}
                size="sm"
                className="flex-1 sm:flex-none"
                aria-pressed={value === "manual"}
                disabled={disabled}
                onClick={() => onChange("manual")}
            >
                Manuel
            </Button>
        </div>
    </div>
);

export default AdvanceSelector;

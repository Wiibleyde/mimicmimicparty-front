import { Button } from "@/components/ui/button";
import { MAX_ROUNDS, MIN_ROUNDS, roundsLabel } from "@/lib/lobby/rounds";

type RoundsSelectorProps = {
    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;
};

const RoundsSelector = ({ value, onChange, disabled }: RoundsSelectorProps) => (
    <div className="flex w-full items-center justify-between gap-3 rounded-base border-2 border-border bg-secondary-background px-4.5 py-3.5">
        <p className="font-bold text-base text-foreground">Nombre de manches</p>
        <div className="flex items-center gap-3">
            <Button
                type="button"
                variant="neutral"
                size="sm"
                aria-label="Une manche de moins"
                disabled={disabled || value <= MIN_ROUNDS}
                onClick={() => onChange(value - 1)}
            >
                -
            </Button>
            <output
                aria-label={roundsLabel(value)}
                className="min-w-6 text-center font-grotesque text-2xl font-bold text-foreground"
            >
                {value}
            </output>
            <Button
                type="button"
                variant="neutral"
                size="sm"
                aria-label="Une manche de plus"
                disabled={disabled || value >= MAX_ROUNDS}
                onClick={() => onChange(value + 1)}
            >
                +
            </Button>
        </div>
    </div>
);

export default RoundsSelector;

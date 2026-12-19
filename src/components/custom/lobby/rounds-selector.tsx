import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_ROUNDS, MIN_ROUNDS, roundsLabel } from "@/lib/lobby/rounds";

type RoundsSelectorProps = {
    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;
};

const RoundsSelector = ({ value, onChange, disabled }: RoundsSelectorProps) => (
    <div className="flex shrink-0 items-center gap-2">
        <Button
            type="button"
            variant="neutral"
            size="icon-sm"
            aria-label="Une manche de moins"
            disabled={disabled || value <= MIN_ROUNDS}
            onClick={() => onChange(value - 1)}
        >
            <Minus aria-hidden />
        </Button>
        <output
            aria-label={roundsLabel(value)}
            className="min-w-8 text-center font-grotesque text-2xl font-extrabold text-foreground"
        >
            {value}
        </output>
        <Button
            type="button"
            variant="neutral"
            size="icon-sm"
            aria-label="Une manche de plus"
            disabled={disabled || value >= MAX_ROUNDS}
            onClick={() => onChange(value + 1)}
        >
            <Plus aria-hidden />
        </Button>
    </div>
);

export default RoundsSelector;

import { Button } from "@/components/ui/button";
import type { VoiceChatMode } from "@/lib/ws/protocol";

const OPTIONS: { value: VoiceChatMode; label: string }[] = [
    { value: "off", label: "Désactivé" },
    { value: "between_rounds", label: "Entre les manches" },
    { value: "always", label: "Toujours" },
];

type VoiceModeSelectorProps = {
    value: VoiceChatMode;
    onChange: (value: VoiceChatMode) => void;
    disabled?: boolean;
};

const VoiceModeSelector = ({ value, onChange, disabled }: VoiceModeSelectorProps) => (
    <div className="flex w-full flex-col gap-3 rounded-base border-2 border-border bg-secondary-background px-4.5 py-3.5">
        <div className="flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-bold text-base text-foreground">Chat vocal</p>
            <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
                {OPTIONS.map((option) => (
                    <Button
                        key={option.value}
                        type="button"
                        variant={value === option.value ? "default" : "neutral"}
                        size="sm"
                        className="flex-1 sm:flex-none"
                        aria-pressed={value === option.value}
                        disabled={disabled}
                        onClick={() => onChange(option.value)}
                    >
                        {option.label}
                    </Button>
                ))}
            </div>
        </div>
        <p className="text-sm text-muted-foreground">
            Toujours coupé pendant l'écoute, l'imitation et le reveal. « Désactivé » retire aussi
            les caméras.
        </p>
    </div>
);

export default VoiceModeSelector;

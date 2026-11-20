import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useMicLevel } from "@/hooks/mic/use-mic-level";
import type { MicrophoneStatus } from "@/hooks/mic/use-microphone";

const BAR_COUNT = 10;
const MIN_BAR_HEIGHT_PX = 4;
const MAX_BAR_HEIGHT_PX = 25;

const STATUS_TITLE: Record<MicrophoneStatus, string> = {
    idle: "Tester le micro",
    prompting: "Demande d'accès au micro…",
    granted: "Micro autorisé",
    denied: "Micro refusé",
    error: "Micro indisponible",
};

type MicTestProps = {
    onStatusChange?: (status: MicrophoneStatus) => void;
};

const MicTest = ({ onStatusChange }: MicTestProps) => {
    const { status, levels, errorMessage, request, release, setEnabled } = useMicLevel(BAR_COUNT);
    const isGranted = status === "granted";

    useEffect(() => {
        if (!isGranted) return;
        setEnabled(true);
        return () => setEnabled(false);
    }, [isGranted, setEnabled]);

    useEffect(() => {
        onStatusChange?.(status);
    }, [status, onStatusChange]);

    return (
        <div className="flex w-full items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background px-3 py-2.5 md:gap-3 md:px-3.5 md:py-3">
            <div
                className={`size-3 shrink-0 rounded-full ${isGranted ? "bg-chart-4" : "bg-muted-foreground"}`}
            />
            <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-base text-foreground">
                    {STATUS_TITLE[status]}
                </p>
                {errorMessage && <p className="text-muted-foreground text-sm">{errorMessage}</p>}
            </div>

            {isGranted && (
                <div className="flex shrink-0 items-center gap-1">
                    {levels.map((level, index) => (
                        <div
                            // biome-ignore lint/suspicious/noArrayIndexKey: barres à position fixe
                            key={index}
                            className="w-1.25 shrink-0 rounded-[3px] bg-chart-4 md:w-1.5"
                            style={{
                                height: `${MIN_BAR_HEIGHT_PX + level * (MAX_BAR_HEIGHT_PX - MIN_BAR_HEIGHT_PX)}px`,
                            }}
                        />
                    ))}
                </div>
            )}

            <Button
                type="button"
                variant="neutral"
                size="sm"
                onClick={isGranted ? release : request}
                disabled={status === "prompting"}
            >
                {isGranted ? "Couper" : errorMessage ? "Réessayer" : "Tester"}
            </Button>
        </div>
    );
};

export default MicTest;

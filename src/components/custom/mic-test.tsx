import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { type MicLevelStatus, useMicLevel } from "@/hooks/use-mic-level";

const BAR_COUNT = 10;
const MIN_BAR_HEIGHT_PX = 4;
const MAX_BAR_HEIGHT_PX = 25;

const STATUS_TITLE: Record<string, string> = {
    idle: "Tester le micro",
    requesting: "Demande d'accès au micro…",
    granted: "Micro autorisé",
    denied: "Micro refusé",
    unsupported: "Micro indisponible",
};

type MicTestProps = {
    onStatusChange?: (status: MicLevelStatus) => void;
};

const MicTest = ({ onStatusChange }: MicTestProps) => {
    const { status, levels, start, stop } = useMicLevel(BAR_COUNT);
    const isGranted = status === "granted";

    useEffect(() => {
        onStatusChange?.(status);
    }, [status, onStatusChange]);

    return (
        <div className="flex w-full items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background px-3 py-2.5 md:gap-3 md:px-[14px] md:py-3">
            <div
                className={`size-3 shrink-0 rounded-full ${isGranted ? "bg-chart-4" : "bg-muted-foreground"}`}
            />
            <p className="min-w-0 flex-1 truncate font-bold text-base text-foreground">
                {STATUS_TITLE[status]}
            </p>

            {isGranted && (
                <div className="flex shrink-0 items-center gap-1">
                    {levels.map((level, index) => (
                        <div
                            // biome-ignore lint/suspicious/noArrayIndexKey: barres à position fixe
                            key={index}
                            className="w-[5px] shrink-0 rounded-[3px] bg-chart-4 md:w-1.5"
                            style={{
                                height: `${MIN_BAR_HEIGHT_PX + level * (MAX_BAR_HEIGHT_PX - MIN_BAR_HEIGHT_PX)}px`,
                            }}
                        />
                    ))}
                </div>
            )}

            {status !== "unsupported" && (
                <Button
                    type="button"
                    variant="neutral"
                    size="sm"
                    onClick={isGranted ? stop : start}
                    disabled={status === "requesting"}
                >
                    {isGranted ? "Couper" : status === "denied" ? "Réessayer" : "Tester"}
                </Button>
            )}
        </div>
    );
};

export default MicTest;

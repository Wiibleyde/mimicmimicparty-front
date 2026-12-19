import { Check, Mic } from "lucide-react";
import type { TakeStatus } from "@/lib/take/take-status";
import { cn } from "@/lib/utils";

const BUTTON_LABELS: Record<TakeStatus, string> = {
    idle: "Commencer la prise",
    countdown: "Annuler le compte à rebours",
    recording: "Arrêter la prise",
    done: "Prise terminée",
};

type TakeButtonProps = {
    status: TakeStatus;
    countdown: number | null;
    missed: boolean;
    disabled: boolean;
    onClick: () => void;
};

const TakeButton = ({ status, countdown, missed, disabled, onClick }: TakeButtonProps) => (
    <div className="relative size-40 shrink-0 lg:size-52">
        {status !== "done" && (
            <span
                className={cn(
                    "absolute inset-0 rounded-full border-3 border-dashed border-main",
                    status === "recording" && "motion-safe:animate-[spin_6s_linear_infinite]",
                )}
                aria-hidden
            />
        )}
        <button
            type="button"
            aria-label={missed ? "Temps écoulé" : BUTTON_LABELS[status]}
            disabled={disabled}
            onClick={onClick}
            className={cn(
                "absolute inset-[11.4%] flex cursor-pointer items-center justify-center rounded-full border-2 border-border bg-main text-main-foreground shadow-shadow transition-transform",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
                "enabled:hover:scale-105 disabled:cursor-not-allowed",
                status === "done" && (missed ? "bg-background" : "bg-chart-4"),
            )}
        >
            {status === "countdown" && (
                <span className="font-grotesque text-8xl leading-none font-extrabold" aria-hidden>
                    {countdown}
                </span>
            )}
            {status === "recording" && (
                <span className="size-12 rounded-lg border-3 border-border bg-secondary-background" />
            )}
            {(status === "idle" || missed) && <Mic className="size-14" aria-hidden />}
            {status === "done" && !missed && (
                <Check className="size-16" strokeWidth={3} aria-hidden />
            )}
        </button>
    </div>
);

export default TakeButton;

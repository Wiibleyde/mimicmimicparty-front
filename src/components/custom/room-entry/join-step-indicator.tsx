import { JOIN_STEPS, type JoinStep } from "@/lib/room-entry/join-steps";
import { cn } from "@/lib/utils";

const JoinStepIndicator = ({ step }: { step: JoinStep }) => {
    const currentIndex = JOIN_STEPS.findIndex((candidate) => candidate.id === step);

    return (
        <ol aria-label="Étapes pour rejoindre la salle" className="flex w-full gap-2">
            {JOIN_STEPS.map((candidate, index) => (
                <li
                    key={candidate.id}
                    aria-current={index === currentIndex ? "step" : undefined}
                    className="flex flex-1 flex-col gap-1.5"
                >
                    <span
                        className={cn(
                            "h-2 rounded-full border-2 border-border",
                            index <= currentIndex ? "bg-main" : "bg-background",
                        )}
                    />
                    <span
                        className={cn(
                            "font-mono text-xs uppercase tracking-[1.44px]",
                            index === currentIndex
                                ? "font-bold text-foreground"
                                : "text-muted-foreground",
                        )}
                    >
                        {index + 1}. {candidate.label}
                    </span>
                </li>
            ))}
        </ol>
    );
};

export default JoinStepIndicator;

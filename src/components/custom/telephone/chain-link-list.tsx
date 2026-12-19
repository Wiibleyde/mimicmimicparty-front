import { Play, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ChainStep } from "@/lib/telephone/chain-steps";
import { cn } from "@/lib/utils";
import type { ChainLinkStatus } from "@/lib/ws/protocol";

const STATUS_LABELS: Record<ChainLinkStatus, string> = {
    waiting: "En attente",
    active: "En cours",
    done: "Prise envoyée",
    missed: "Manqué",
};
const UNREVEALED_LABEL = "À venir";
const LEFT_LABEL = "Parti";

type ChainLinkListProps = {
    steps: ChainStep[];
    /** Pendant le reveal : un maillon réussi absent de l'ordre de reveal appartient à un joueur parti. */
    revealOrder?: readonly string[];
    playingUrl?: string | null;
    onReplay?: (takeUrl: string) => void;
};

function statusLabel(step: ChainStep, revealOrder: readonly string[] | undefined) {
    if (!revealOrder || step.status !== "done") return STATUS_LABELS[step.status];
    return revealOrder.includes(step.playerId) ? UNREVEALED_LABEL : LEFT_LABEL;
}

function detailLabel(step: ChainStep) {
    if (step.status === "missed" || !step.sourceLabel) return null;
    return `${step.status === "active" ? "Imite" : "A imité"} ${step.sourceLabel}`;
}

const ChainLinkList = ({ steps, revealOrder, playingUrl, onReplay }: ChainLinkListProps) => (
    <ol aria-label="La chaîne" className="flex w-full flex-col gap-2">
        {steps.map((step, index) => (
            <li
                key={step.playerId}
                aria-current={step.status === "active" ? "step" : undefined}
                className={cn(
                    "flex items-center gap-3 rounded-base border-2 border-border px-3 py-2",
                    step.status === "active"
                        ? "bg-chart-2 shadow-shadow"
                        : "bg-secondary-background",
                    step.status === "missed" && "opacity-60",
                )}
            >
                <span className="font-mono text-sm font-bold text-muted-foreground">
                    {index + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate font-bold text-foreground">
                        {step.name}
                        {step.isSelf && " (toi)"}
                    </p>
                    {detailLabel(step) && (
                        <p className="text-xs text-muted-foreground">{detailLabel(step)}</p>
                    )}
                </div>
                {step.originalScore !== null ? (
                    <p className="shrink-0 font-grotesque text-xl font-extrabold text-foreground">
                        {Math.round(step.originalScore)}
                        <span className="text-xs font-medium">/100</span>
                    </p>
                ) : (
                    <Badge className="bg-background">{statusLabel(step, revealOrder)}</Badge>
                )}
                {onReplay && step.takeUrl && (
                    <Button
                        type="button"
                        size="icon-sm"
                        variant="neutral"
                        className="shrink-0 rounded-full"
                        aria-label={`Réécouter la prise de ${step.name}`}
                        disabled={playingUrl === step.takeUrl}
                        onClick={() => step.takeUrl && onReplay(step.takeUrl)}
                    >
                        {playingUrl === step.takeUrl ? (
                            <Volume2 aria-hidden />
                        ) : (
                            <Play aria-hidden />
                        )}
                    </Button>
                )}
            </li>
        ))}
    </ol>
);

export default ChainLinkList;

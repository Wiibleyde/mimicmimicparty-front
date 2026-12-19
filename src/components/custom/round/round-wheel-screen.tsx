import type { Ref } from "react";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import Wheel from "@/components/custom/wheel/wheel";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { WHEEL_RULES, type WheelRule } from "@/lib/wheel/wheel-rules";
import RoundLayout from "./round-layout";
import RoundStage from "./round-stage";
import StageTitle from "./stage-title";

const WHEEL_LABELS = WHEEL_RULES.map(({ label }) => label);
const WHEEL_COLORS = WHEEL_RULES.map(({ fill }) => fill);
const KIND_LABELS: Record<WheelRule["kind"], string> = {
    sabotage: "Sabotage",
    score: "Bonus",
};

type RoundWheelScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    rotorRef: Ref<SVGGElement>;
    rule: WheelRule | null;
    subtitle?: string | null;
};

const RoundWheelScreen = ({
    roundNumber,
    roundTotal,
    players,
    rotorRef,
    rule,
    subtitle,
}: RoundWheelScreenProps) => (
    <RoundLayout roundNumber={roundNumber} roundTotal={roundTotal} players={players}>
        <RoundStage>
            <StageTitle title={rule ? "C'est tombé !" : "La roue tourne…"}>{subtitle}</StageTitle>
            <Wheel
                labels={WHEEL_LABELS}
                colors={WHEEL_COLORS}
                rotorRef={rotorRef}
                className="h-auto w-60 shrink-0 lg:w-72"
            />
            <div
                className="flex min-h-36 w-full max-w-md flex-col items-center gap-2"
                aria-live="polite"
            >
                {rule && (
                    <div
                        className={cn(
                            "flex w-full flex-col items-center gap-2 rounded-base border-2 border-border px-5 py-4 text-center shadow-shadow",
                            rule.badgeClass,
                        )}
                    >
                        <Badge variant="neutral">{KIND_LABELS[rule.kind]}</Badge>
                        <p className="flex items-center gap-2 font-grotesque text-4xl font-extrabold text-foreground">
                            {rule.icon && <img src={rule.icon} alt="" className="size-8" />}
                            {rule.label}
                        </p>
                        <p className="text-base font-bold text-foreground">{rule.description}</p>
                    </div>
                )}
            </div>
        </RoundStage>
    </RoundLayout>
);

export default RoundWheelScreen;

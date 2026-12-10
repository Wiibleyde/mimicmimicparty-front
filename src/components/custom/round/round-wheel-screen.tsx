import type { Ref } from "react";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import Wheel from "@/components/custom/wheel/wheel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { WHEEL_RULES, type WheelRule } from "@/lib/wheel/wheel-rules";
import RoundLayout from "./round-layout";

const WHEEL_LABELS = WHEEL_RULES.map(({ label }) => label);
const WHEEL_COLORS = WHEEL_RULES.map(({ fill }) => fill);
const KIND_LABELS: Record<WheelRule["kind"], string> = {
    sabotage: "Sabotage",
    score: "Bonus",
};

type RoundWheelScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    rotorRef: Ref<SVGGElement>;
    rule: WheelRule | null;
    chainOrder?: string | null;
};

const RoundWheelScreen = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    rotorRef,
    rule,
    chainOrder,
}: RoundWheelScreenProps) => (
    <RoundLayout
        roomCode={roomCode}
        roundLabel={`Manche ${roundNumber} / ${roundTotal}`}
        players={players}
        chatDescription="Chat coupé pendant la roue."
    >
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="flex h-full w-full flex-col items-center justify-center gap-5 px-4 lg:px-6">
                <p className="text-center font-mono text-xs font-bold uppercase text-muted-foreground lg:text-lg">
                    La roue
                </p>
                <Wheel
                    labels={WHEEL_LABELS}
                    colors={WHEEL_COLORS}
                    rotorRef={rotorRef}
                    className="h-auto w-60 shrink-0 lg:w-80"
                />
                {chainOrder && (
                    <p className="text-center text-sm font-bold text-foreground">
                        Ordre de la chaîne : {chainOrder}
                    </p>
                )}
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
                            <p className="text-base font-bold text-foreground">
                                {rule.description}
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    </RoundLayout>
);

export default RoundWheelScreen;

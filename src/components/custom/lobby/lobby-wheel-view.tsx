import { useRef } from "react";
import RoundWheelScreen from "@/components/custom/round/round-wheel-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { useWheelSpin } from "@/hooks/wheel/use-wheel-spin";
import { WHEEL_RULES, wheelRule, wheelRuleIndex } from "@/lib/wheel/wheel-rules";
import type { PhaseRound } from "@/lib/ws/protocol";

type LobbyWheelViewProps = {
    round: PhaseRound;
    subtitle: string | null;
    deadline: number | null;
    players: ScorePlayer[];
    serverNow: () => number;
};

const LobbyWheelView = ({ round, subtitle, deadline, players, serverNow }: LobbyWheelViewProps) => {
    const rotorRef = useRef<SVGGElement>(null);
    const landed = useWheelSpin({
        rotorRef,
        startAt: round.startAt,
        deadline,
        index: round.rule ? wheelRuleIndex(round.rule) : 0,
        count: WHEEL_RULES.length,
        serverNow,
    });
    return (
        <RoundWheelScreen
            roundNumber={round.index + 1}
            roundTotal={round.total}
            players={players}
            rotorRef={rotorRef}
            rule={landed && round.rule ? wheelRule(round.rule) : null}
            subtitle={subtitle}
        />
    );
};

export default LobbyWheelView;

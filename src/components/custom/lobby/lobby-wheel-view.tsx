import { useRef } from "react";
import RoundWheelScreen from "@/components/custom/round/round-wheel-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { useWheelSpin } from "@/hooks/wheel/use-wheel-spin";
import { WHEEL_RULES, wheelRule, wheelRuleIndex } from "@/lib/wheel/wheel-rules";
import type { PhaseRound } from "@/lib/ws/protocol";

type LobbyWheelViewProps = {
    roomCode: string;
    round: PhaseRound;
    chainOrder: string | null;
    deadline: number | null;
    players: ScorePlayer[];
    serverNow: () => number;
};

const LobbyWheelView = ({
    roomCode,
    round,
    chainOrder,
    deadline,
    players,
    serverNow,
}: LobbyWheelViewProps) => {
    const rotorRef = useRef<SVGGElement>(null);
    const landed = useWheelSpin({
        rotorRef,
        startAt: round.startAt,
        deadline,
        index: wheelRuleIndex(round.rule),
        count: WHEEL_RULES.length,
        serverNow,
    });
    return (
        <RoundWheelScreen
            roomCode={roomCode}
            roundNumber={round.index + 1}
            roundTotal={round.total}
            players={players}
            rotorRef={rotorRef}
            rule={landed ? wheelRule(round.rule) : null}
            chainOrder={chainOrder}
        />
    );
};

export default LobbyWheelView;

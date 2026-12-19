import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { RoundPlaybackStatus } from "@/hooks/audio/use-round-playback";
import RoundLayout from "./round-layout";
import RoundStage from "./round-stage";
import StageTitle from "./stage-title";
import Waveform, { MAX_BAR_HEIGHT } from "./waveform";

const MIN_BAR_HEIGHT = 6;

type RoundListeningScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    status: RoundPlaybackStatus;
    waveform: number[];
    currentTime: number;
    duration: number;
};

const RoundListeningScreen = ({
    roundNumber,
    roundTotal,
    players,
    status,
    waveform,
    currentTime,
    duration,
}: RoundListeningScreenProps) => (
    <RoundLayout roundNumber={roundNumber} roundTotal={roundTotal} players={players}>
        <RoundStage>
            <img
                src="/blob/ready.svg"
                alt=""
                className="size-28 select-none lg:size-36"
                draggable={false}
            />
            {status === "error" ? (
                <StageTitle title="Le son n'a pas pu être joué">
                    Vérifie le volume et les réglages audio de ton navigateur.
                </StageTitle>
            ) : (
                <StageTitle title="Écoute bien !">
                    Retiens la mélodie et le rythme : c'est à toi juste après.
                </StageTitle>
            )}
            <Waveform
                bars={waveform.map((peak) => Math.max(MIN_BAR_HEIGHT, peak * MAX_BAR_HEIGHT))}
                progress={duration > 0 ? currentTime / duration : 0}
                className="max-w-2xl"
            />
        </RoundStage>
    </RoundLayout>
);

export default RoundListeningScreen;

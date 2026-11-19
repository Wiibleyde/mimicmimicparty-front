import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { RoundPlaybackStatus } from "@/hooks/audio/use-round-playback";
import Game from "./listening-card";
import RoundLayout from "./round-layout";
import { MAX_BAR_HEIGHT } from "./waveform";

const MIN_BAR_HEIGHT = 6;

type RoundListeningScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    status: RoundPlaybackStatus;
    waveform: number[];
    currentTime: number;
    duration: number;
};

function title(status: RoundPlaybackStatus): string {
    if (status === "error") return "Son impossible à jouer.";
    return "Écoute bien.";
}

const RoundListeningScreen = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    status,
    waveform,
    currentTime,
    duration,
}: RoundListeningScreenProps) => {
    return (
        <RoundLayout
            roomCode={roomCode}
            players={players}
            chatDescription="Chat coupé : tout le monde écoute."
        >
            <Game
                label={`Manche ${roundNumber} / ${roundTotal}`}
                title={title(status)}
                audio={{
                    url: null,
                    waveform: waveform.map((peak) =>
                        Math.max(MIN_BAR_HEIGHT, peak * MAX_BAR_HEIGHT),
                    ),
                    currentTime,
                    duration,
                }}
            />
        </RoundLayout>
    );
};

export default RoundListeningScreen;

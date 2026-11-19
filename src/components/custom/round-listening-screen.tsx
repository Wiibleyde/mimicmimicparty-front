import { Link } from "@tanstack/react-router";
import Game from "@/components/custom/game";
import PageLayout from "@/components/custom/pagelayout";
import Score, { type ScorePlayer } from "@/components/custom/score";
import VoiceChat from "@/components/custom/voicechat";
import { MAX_BAR_HEIGHT } from "@/components/custom/waveform";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RoundPlaybackStatus } from "@/hooks/use-round-playback";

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
        <PageLayout
            headerButtons={[
                <Badge key="room-code" variant="neutral">
                    Salle {roomCode}
                </Badge>,
                <Button
                    key="leave"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Quitter
                </Button>,
            ]}
            className="w-full flex flex-1 flex-col gap-4 lg:flex-row lg:gap-7"
        >
            <Score chatEnabled={false} players={players} />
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
            <VoiceChat
                enabled={false}
                compact
                description="Chat coupé : tout le monde écoute."
                className="lg:hidden"
            />
        </PageLayout>
    );
};

export default RoundListeningScreen;

import { createFileRoute } from "@tanstack/react-router";
import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import Game from "@/components/custom/round/listening-card";
import VoiceChat from "@/components/custom/round/voice-chat";
import Score from "@/components/custom/scoreboard/score";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/game")({
    component: GamePage,
});

const players = [
    {
        name: "Joueur 1",
        score: 10,
    },
    {
        name: "Joueur 2",
        score: 20,
    },
    {
        name: "Joueur 3",
        score: 30,
    },
];

const chatEnabled = true;
const audio = {
    url: null,
    duration: 4,
    currentTime: 2,
    replays: 2,
    waveform: [
        6, 102, 23, 28, 18, 60, 74, 73, 89, 32, 28, 10, 75, 17, 111, 41, 64, 19, 25, 60, 58, 104,
        34, 70, 7, 33, 21, 99, 55, 85, 49, 19, 30, 37, 100, 26, 101, 10, 25, 15, 70, 61, 88, 77, 41,
        22, 16, 76, 14, 114, 23, 65, 13, 32, 52, 74, 94, 50, 63, 10, 37, 8, 105, 36,
    ],
};

const gameState = {
    currentMatch: 2,
    totalMatch: 5,
    currentListen: 1,
    totalListen: 3,
};

function GamePage() {
    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" className="bg-secondary-background">
                    Manche {gameState.currentMatch} / {gameState.totalMatch}
                </Badge>,
                <Badge key="listen" className="bg-chart-3">
                    Ecoute {gameState.currentListen} / {gameState.totalListen}
                </Badge>,
                <LeaveButton key="quit" variant="noShadow" className="bg-secondary-background" />,
            ]}
            className="w-full flex flex-1 flex-col gap-4 lg:flex-row lg:gap-7"
        >
            <Score chatEnabled={chatEnabled} players={players} />
            <Game label="Pack Animaux · son 2 sur 5" players={players} audio={audio} />
            <VoiceChat enabled={chatEnabled} compact className="lg:hidden" />
        </PageLayout>
    );
}

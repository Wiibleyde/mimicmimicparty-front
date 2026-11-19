import { createFileRoute, Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import Score, { type ScorePlayer } from "@/components/custom/score";
import SpectatorScreen from "@/components/custom/spectator-screen";
import VoiceChat from "@/components/custom/voicechat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/spectate")({
    component: SpectatePage,
});

const activePlayer = { name: "Inès", color: "bg-chart-2" };

const players: ScorePlayer[] = [
    {
        name: "Léa (toi)",
        score: 1322,
        color: "bg-chart-1",
        highlighted: true,
        badge: <Badge className="bg-chart-4">+82</Badge>,
    },
    {
        name: "Tom",
        score: 1054,
        color: "bg-chart-3",
        badge: <Badge className="bg-chart-4">+74</Badge>,
    },
    {
        name: activePlayer.name,
        score: 870,
        color: activePlayer.color,
        badge: <Badge className="bg-chart-2">En train</Badge>,
    },
];

const LIVE_LEVELS = [
    6, 70, 17, 21, 14, 42, 52, 51, 61, 24, 21, 9, 52, 13, 76, 29, 45, 15, 19, 42, 41, 71, 25, 49, 7,
    24, 16, 68, 39, 58, 35, 15, 22, 26, 69, 20, 69, 9, 19, 12, 49, 43, 60, 53, 30, 17, 13, 53,
].map((height) => height / 76);
const LIVE_PROGRESS = 30 / LIVE_LEVELS.length;

function SpectatePage() {
    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" className="bg-secondary-background">
                    Manche 2 / 5
                </Badge>,
                <Badge key="turn" className="bg-chart-2">
                    {activePlayer.name} joue
                </Badge>,
                <Button
                    variant="noShadow"
                    size="sm"
                    key="quit"
                    className="bg-secondary-background"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Quitter
                </Button>,
            ]}
            className="w-full flex flex-1 flex-col gap-4 lg:flex-row lg:gap-7"
        >
            <Score
                chatEnabled={false}
                chatDescription="Coupé pendant la prise d'Inès."
                players={players}
            />
            <SpectatorScreen
                playerName={activePlayer.name}
                playerColor={activePlayer.color}
                sabotage="Découpé"
                levels={LIVE_LEVELS}
                progress={LIVE_PROGRESS}
            />
            <VoiceChat
                enabled={false}
                compact
                description="Ton micro est coupé jusqu'à la fin de sa prise."
                className="lg:hidden"
            />
        </PageLayout>
    );
}

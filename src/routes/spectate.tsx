import { createFileRoute, Link } from "@tanstack/react-router";
import { type PlayerColorId, playerColorClassName } from "@/components/custom/color-picker";
import PageLayout from "@/components/custom/pagelayout";
import Score, { type ScorePlayer } from "@/components/custom/score";
import SpectatorScreen from "@/components/custom/spectator-screen";
import VoiceChat from "@/components/custom/voicechat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/spectate")({
    component: SpectatePage,
});

const activePlayer: { name: string; color: PlayerColorId } = { name: "Inès", color: "chart-2" };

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
        color: playerColorClassName(activePlayer.color),
        badge: <Badge className={playerColorClassName(activePlayer.color)}>En train</Badge>,
    },
];

const LIVE_LEVELS = [
    0.08, 0.92, 0.22, 0.28, 0.18, 0.55, 0.68, 0.67, 0.8, 0.32, 0.28, 0.12, 0.68, 0.17, 1, 0.38,
    0.59, 0.2, 0.25, 0.55, 0.54, 0.93, 0.33, 0.64, 0.09, 0.32, 0.21, 0.89, 0.51, 0.76, 0.46, 0.2,
    0.29, 0.34, 0.91, 0.26, 0.91, 0.12, 0.25, 0.16, 0.64, 0.57, 0.79, 0.7, 0.39, 0.22, 0.17, 0.7,
];
const LIVE_PROGRESS = 0.625;

function SpectatePage() {
    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" className="bg-secondary-background">
                    Manche 2 / 5
                </Badge>,
                <Badge key="turn" className={playerColorClassName(activePlayer.color)}>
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
                chatDescription={`Coupé pendant la prise de ${activePlayer.name}.`}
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

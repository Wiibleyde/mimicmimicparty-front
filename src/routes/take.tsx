import { createFileRoute, Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import Score, { type ScorePlayer } from "@/components/custom/score";
import TakeScreen from "@/components/custom/take-screen";
import VoiceChat from "@/components/custom/voicechat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTakeRecording } from "@/hooks/use-take-recording";

export const Route = createFileRoute("/take")({
    component: TakePage,
});

const MAX_TAKE_SECONDS = 5;
const WAVEFORM_BAR_COUNT = 40;

const players: ScorePlayer[] = [
    {
        name: "Léa (toi)",
        score: 1240,
        color: "bg-chart-1",
        highlighted: true,
        badge: <Badge className="bg-chart-1">En train</Badge>,
    },
    {
        name: "Tom",
        score: 1054,
        color: "bg-chart-3",
        badge: <Badge className="bg-chart-4">+74</Badge>,
    },
    {
        name: "Inès",
        score: 870,
        color: "bg-chart-2",
        badge: <Badge variant="neutral">À venir</Badge>,
    },
];

function TakePage() {
    const { status, elapsedSeconds, waveform, errorMessage, starting, onStart, onStop } =
        useTakeRecording(MAX_TAKE_SECONDS, WAVEFORM_BAR_COUNT);

    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" className="bg-secondary-background">
                    Manche 2 / 5
                </Badge>,
                <Badge key="turn" className="bg-main">
                    À toi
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
            <Score chatEnabled={false} players={players} />
            <TakeScreen
                status={status}
                elapsedSeconds={elapsedSeconds}
                maxSeconds={MAX_TAKE_SECONDS}
                levels={waveform}
                echoFrom="Tom"
                errorMessage={errorMessage}
                starting={starting}
                onStart={onStart}
                onStop={onStop}
            />
            <VoiceChat
                enabled={false}
                compact
                description="Chat coupé : tout le monde t'écoute."
                className="lg:hidden"
            />
        </PageLayout>
    );
}

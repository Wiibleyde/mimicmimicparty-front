import { createFileRoute, Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import ResultCard from "@/components/custom/result-card";
import Score, { type ScorePlayer } from "@/components/custom/score";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAudioPeaks } from "@/hooks/use-audio-peaks";
import { useAudioPlayer } from "@/hooks/use-audio-player";

export const Route = createFileRoute("/result")({
    component: ResultPage,
});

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
        name: "Inès",
        score: 870,
        color: "bg-chart-2",
        badge: <Badge className="bg-secondary-background">À venir</Badge>,
    },
];

const criteria = [
    { label: "Mélodie", value: 88, color: "bg-chart-1" },
    { label: "Rythme", value: 76, color: "bg-chart-3" },
    { label: "Attaques", value: 81, color: "bg-chart-2" },
];

const originalAudioUrl = "/audio/original.mp3";
const takeAudioUrl = "/audio/take.mp3";
const PEAK_COUNT = 34;

const chatEnabled = true;

function ResultPage() {
    const originalPlayer = useAudioPlayer(originalAudioUrl);
    const takePlayer = useAudioPlayer(takeAudioUrl);
    const originalPeaks = useAudioPeaks(originalAudioUrl, PEAK_COUNT);
    const takePeaks = useAudioPeaks(takeAudioUrl, PEAK_COUNT);

    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" className="bg-secondary-background">
                    Manche 2 / 5
                </Badge>,
                <Badge key="next" className="bg-chart-3">
                    Inès dans 5 s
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
                chatEnabled={chatEnabled}
                chatDescription="Ouvert entre les prises."
                players={players}
            />
            <ResultCard
                label="Ta prise"
                score={82}
                maxScore={100}
                verdict="Belle imitation, malgré l'écho"
                criteria={criteria}
                original={{ peaks: originalPeaks, player: originalPlayer }}
                take={{
                    peaks: takePeaks,
                    player: takePlayer,
                    label: "Ta prise (avec écho)",
                    replayLabel: "Réécouter ta prise",
                }}
            />
        </PageLayout>
    );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageLayout from "@/components/custom/pagelayout";
import Score, { type ScorePlayer } from "@/components/custom/score";
import TakeScreen from "@/components/custom/take-screen";
import VoiceChat from "@/components/custom/voicechat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMicLevel } from "@/hooks/use-mic-level";
import { useTakeTimer } from "@/hooks/use-take-timer";
import { useTakeWaveform } from "@/hooks/use-take-waveform";

export const Route = createFileRoute("/take")({
    component: TakePage,
});

const MAX_TAKE_SECONDS = 5;
const WAVEFORM_BAR_COUNT = 40;
const INTERRUPTED_MESSAGE = "Le micro s'est coupé pendant la prise.";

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
    const { status, startedAt, elapsedSeconds, start, stop } = useTakeTimer(MAX_TAKE_SECONDS);
    const mic = useMicLevel(WAVEFORM_BAR_COUNT);
    const waveform = useTakeWaveform({
        status,
        startedAt,
        maxSeconds: MAX_TAKE_SECONDS,
        levels: mic.levels,
        barCount: WAVEFORM_BAR_COUNT,
    });

    const [startRequested, setStartRequested] = useState(false);
    const [interrupted, setInterrupted] = useState(false);

    const handleStart = () => {
        setInterrupted(false);
        setStartRequested(true);
        mic.request();
    };

    const { stream, setEnabled, release: releaseMic } = mic;
    useEffect(() => {
        if (!stream) return;
        setEnabled(status === "recording");
        return () => setEnabled(false);
    }, [status, stream, setEnabled]);

    useEffect(() => {
        if (!startRequested) return;
        if (mic.status === "granted") {
            start();
            setStartRequested(false);
        } else if (mic.status === "denied" || mic.status === "error") {
            setStartRequested(false);
        }
    }, [startRequested, mic.status, start]);

    useEffect(() => {
        if (status === "recording" && mic.status !== "granted") {
            setInterrupted(true);
            stop();
        }
    }, [status, mic.status, stop]);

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
                    onClick={releaseMic}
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
                errorMessage={mic.errorMessage ?? (interrupted ? INTERRUPTED_MESSAGE : null)}
                starting={startRequested || mic.status === "prompting"}
                onStart={handleStart}
                onStop={stop}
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

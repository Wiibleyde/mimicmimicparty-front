import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { useVoiceChat } from "@/hooks/voice/use-voice-chat";

type VoiceDockProps = {
    voice: ReturnType<typeof useVoiceChat>;
    open: boolean;
};

const VoiceDock = ({ voice, open }: VoiceDockProps) => (
    <section
        aria-label="Chat vocal"
        className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-2rem)] flex-col items-start gap-2 sm:max-w-sm"
    >
        {voice.errorMessage && (
            <p
                role="alert"
                className="rounded-base border-2 border-border bg-chart-2 px-3 py-2 text-sm text-foreground"
            >
                {voice.errorMessage}
            </p>
        )}
        {voice.status === "connected" ? (
            <>
                {!open && (
                    <p
                        role="status"
                        className="rounded-base border-2 border-border bg-secondary-background px-3 py-1.5 text-sm text-foreground"
                    >
                        Vocal en pause, il reprend tout seul après la manche.
                    </p>
                )}
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant={voice.micOn ? "default" : "neutral"}
                        aria-pressed={voice.micOn}
                        onClick={voice.toggleMic}
                    >
                        {voice.micOn ? <Mic aria-hidden /> : <MicOff aria-hidden />}
                        {voice.micOn ? "Micro ouvert" : "Micro coupé"}
                    </Button>
                    {voice.playbackBlocked && (
                        <Button type="button" size="sm" onClick={voice.resumePlayback}>
                            <Volume2 aria-hidden />
                            Activer le son
                        </Button>
                    )}
                    <Button
                        type="button"
                        size="icon-sm"
                        variant="neutral"
                        aria-label="Quitter le chat vocal"
                        onClick={voice.leave}
                    >
                        <PhoneOff aria-hidden />
                    </Button>
                </div>
            </>
        ) : (
            <Button
                type="button"
                size="sm"
                variant="neutral"
                disabled={voice.status === "connecting"}
                onClick={voice.join}
            >
                <Mic aria-hidden />
                {voice.status === "connecting" ? "Connexion..." : "Rejoindre le vocal"}
            </Button>
        )}
    </section>
);

export default VoiceDock;

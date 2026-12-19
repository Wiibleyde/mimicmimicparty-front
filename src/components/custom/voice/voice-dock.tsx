import { Mic, MicOff, PhoneOff, Users, Volume2 } from "lucide-react";
import { useState } from "react";
import PlayerAvatar from "@/components/custom/player-avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import type { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import { canAccessAdmin } from "@/lib/admin/admin-access";
import type { RoomPlayer } from "@/lib/ws/protocol";
import VoicePlayersPanel from "./voice-players-panel";

type VoiceDockProps = {
    voice: ReturnType<typeof useVoiceChat>;
    open: boolean;
    roomCode: string;
    sessionToken: string;
    selfId: string;
    isHost: boolean;
    players: RoomPlayer[];
};

const VoiceDock = ({
    voice,
    open,
    roomCode,
    sessionToken,
    selfId,
    isHost,
    players,
}: VoiceDockProps) => {
    const [playersShown, setPlayersShown] = useState(false);
    const { account } = useAuth();
    const mutedForRoom = players.some(({ id, voiceMuted }) => id === selfId && voiceMuted);
    const pausedNotice = open ? null : "Vocal en pause, il reprend tout seul après la manche.";
    const notice = mutedForRoom ? "L'hôte ou un modérateur t'a coupé." : pausedNotice;

    return (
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
                    {playersShown && (
                        <VoicePlayersPanel
                            roomCode={roomCode}
                            sessionToken={sessionToken}
                            players={players.filter(({ id }) => id !== selfId)}
                            volumes={voice.volumes}
                            onVolumeChange={voice.setVolume}
                            canModerate={isHost || canAccessAdmin(account)}
                        />
                    )}
                    {notice && (
                        <p
                            role="status"
                            className="rounded-base border-2 border-border bg-secondary-background px-3 py-1.5 text-sm text-foreground"
                        >
                            {notice}
                        </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant={voice.micOn ? "default" : "neutral"}
                            aria-pressed={voice.micOn}
                            disabled={mutedForRoom}
                            onClick={voice.toggleMic}
                        >
                            {voice.micOn && !mutedForRoom ? (
                                <Mic aria-hidden />
                            ) : (
                                <MicOff aria-hidden />
                            )}
                            {mutedForRoom && "Micro bloqué"}
                            {!mutedForRoom && (voice.micOn ? "Micro ouvert" : "Micro coupé")}
                        </Button>
                        <Button
                            type="button"
                            size="icon-sm"
                            variant="neutral"
                            aria-label="Joueurs du chat vocal"
                            aria-expanded={playersShown}
                            onClick={() => setPlayersShown(!playersShown)}
                        >
                            <Users aria-hidden />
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
                        {players
                            .filter(({ id }) => voice.speakingIds.includes(id))
                            .map(({ id, nickname, color }) => (
                                <div key={id} role="img" aria-label={`${nickname} parle`}>
                                    <PlayerAvatar
                                        nickname={nickname}
                                        color={color}
                                        size="sm"
                                        speaking
                                    />
                                </div>
                            ))}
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
};

export default VoiceDock;

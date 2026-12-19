import { Mic, MicOff, PhoneOff, Users, Volume2 } from "lucide-react";
import { useState } from "react";
import PlayerAvatar from "@/components/custom/player-avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import type { useVoiceCamera } from "@/hooks/voice/use-voice-camera";
import type { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import { canAccessAdmin } from "@/lib/admin/admin-access";
import type { RoomPlayer } from "@/lib/ws/protocol";
import CameraControls from "./camera-controls";
import CameraPanel from "./camera-panel";
import VoicePlayersPanel from "./voice-players-panel";

type VoiceDockProps = {
    voice: ReturnType<typeof useVoiceChat>;
    camera: ReturnType<typeof useVoiceCamera>;
    open: boolean;
    roomCode: string;
    sessionToken: string;
    selfId: string;
    isHost: boolean;
    players: RoomPlayer[];
};

const VoiceDock = ({
    voice,
    camera,
    open,
    roomCode,
    sessionToken,
    selfId,
    isHost,
    players,
}: VoiceDockProps) => {
    const [panel, setPanel] = useState<"players" | "camera" | null>(null);
    const playersShown = panel === "players";
    const errorMessage = voice.errorMessage ?? camera.errorMessage;
    const { account } = useAuth();
    const mutedForRoom = players.some(({ id, voiceMuted }) => id === selfId && voiceMuted);
    const micLive = voice.micOn && open && !mutedForRoom;
    let micLabel = "Micro coupé";
    if (voice.micOn) micLabel = open ? "Micro ouvert" : "Micro en pause";
    if (mutedForRoom) micLabel = "Micro bloqué";

    return (
        <section
            aria-label="Chat vocal"
            className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-2rem)] flex-col items-start gap-2 sm:max-w-sm"
        >
            {errorMessage && (
                <p
                    role="alert"
                    className="rounded-base border-2 border-border bg-chart-2 px-3 py-2 text-sm text-foreground"
                >
                    {errorMessage}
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
                            hiddenCameraIds={camera.hiddenIds}
                            onCameraHiddenChange={camera.setHidden}
                            canModerate={isHost || canAccessAdmin(account)}
                        />
                    )}
                    {panel === "camera" && !mutedForRoom && <CameraPanel camera={camera} />}
                    {mutedForRoom && (
                        <p
                            role="status"
                            className="rounded-base border-2 border-border bg-secondary-background px-3 py-1.5 text-sm text-foreground"
                        >
                            L'hôte ou un modérateur t'a coupé.
                        </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant={micLive ? "default" : "neutral"}
                            disabled={mutedForRoom}
                            onClick={voice.toggleMic}
                        >
                            {micLive ? <Mic aria-hidden /> : <MicOff aria-hidden />}
                            {micLabel}
                        </Button>
                        <CameraControls
                            camera={camera}
                            blocked={mutedForRoom}
                            panelShown={panel === "camera"}
                            onPanelToggle={(shown) => setPanel(shown ? "camera" : null)}
                        />
                        <Button
                            type="button"
                            size="icon-sm"
                            variant="neutral"
                            aria-label="Joueurs du chat vocal"
                            aria-expanded={playersShown}
                            onClick={() => setPanel(playersShown ? null : "players")}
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

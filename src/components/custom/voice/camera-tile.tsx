import PlayerAvatar from "@/components/custom/player-avatar";
import type { useVoiceCamera } from "@/hooks/voice/use-voice-camera";
import type { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import type { RoomPlayer } from "@/lib/ws/protocol";
import CameraActions from "./camera-actions";
import CameraVideo from "./camera-video";

type CameraTileProps = {
    voice: ReturnType<typeof useVoiceChat>;
    camera: ReturnType<typeof useVoiceCamera>;
    roomCode: string;
    sessionToken: string;
    selfId: string;
    players: RoomPlayer[];
};

const placeholderText = (player: RoomPlayer, paused: boolean, hidden: boolean) => {
    if (hidden) return "Caméra masquée";
    if (!player.cameraOn || player.voiceMuted) return "Sans caméra";
    return paused ? "Connexion trop faible : pas de vidéo" : "En attente de l'image";
};

/** Caméra du joueur dont c'est le tour. Rien ne s'affiche tant que personne n'a allumé la sienne. */
const CameraTile = ({
    voice,
    camera,
    roomCode,
    sessionToken,
    selfId,
    players,
}: CameraTileProps) => {
    const player = players.find(({ id }) => id === camera.cameraPlayerId);
    if (voice.status !== "connected" || !player || !players.some((p) => p.cameraOn)) return null;
    const isSelf = player.id === selfId;
    if (isSelf && !camera.stream) return null;

    const hidden = !isSelf && camera.hiddenIds.includes(player.id);
    const remote = voice.remoteCamera?.playerId === player.id ? voice.remoteCamera.track : null;
    const source = isSelf ? camera.stream : remote;
    const visible = source && !hidden && !player.voiceMuted && !voice.cameraPaused;

    return (
        <section
            aria-label={isSelf ? "Ta caméra" : `Caméra de ${player.nickname}`}
            className="sticky top-2 z-30 mt-4 flex w-full items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-2 text-foreground text-sm lg:mt-5 lg:w-auto lg:min-w-96"
        >
            <div className="w-28 shrink-0 lg:w-44">
                {visible ? (
                    <CameraVideo
                        label={isSelf ? "Ton image" : `Image de ${player.nickname}`}
                        source={source}
                    />
                ) : (
                    <div className="flex aspect-4/3 w-full items-center justify-center rounded-base border-2 border-border bg-background">
                        <PlayerAvatar nickname={player.nickname} color={player.color} />
                    </div>
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="truncate font-bold">{isSelf ? "Tu es à l'image" : player.nickname}</p>
                {!visible && <p>{placeholderText(player, voice.cameraPaused, hidden)}</p>}
                {!isSelf && player.cameraOn && (
                    <CameraActions
                        key={player.id}
                        roomCode={roomCode}
                        sessionToken={sessionToken}
                        player={player}
                        hidden={hidden}
                        onHiddenChange={camera.setHidden}
                    />
                )}
            </div>
        </section>
    );
};

export default CameraTile;

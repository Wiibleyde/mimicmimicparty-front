import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import PlayerAvatar from "@/components/custom/player-avatar";
import { Button } from "@/components/ui/button";
import { setPlayerVoiceMuted } from "@/lib/api/voice";
import type { RoomPlayer } from "@/lib/ws/protocol";
import CameraActions from "./camera-actions";

type VoicePlayersPanelProps = {
    roomCode: string;
    sessionToken: string;
    players: RoomPlayer[];
    volumes: Record<string, number>;
    onVolumeChange: (playerId: string, volume: number) => void;
    hiddenCameraIds: string[];
    onCameraHiddenChange: (playerId: string, hidden: boolean) => void;
    /** Hôte ou modérateur : peut couper un joueur pour toute la salle. */
    canModerate: boolean;
};

const VoicePlayersPanel = ({
    roomCode,
    sessionToken,
    players,
    volumes,
    onVolumeChange,
    hiddenCameraIds,
    onCameraHiddenChange,
    canModerate,
}: VoicePlayersPanelProps) => {
    const [error, setError] = useState<string | null>(null);

    const toggleForRoom = async (player: RoomPlayer) => {
        setError(null);
        try {
            await setPlayerVoiceMuted(roomCode, sessionToken, player.id, !player.voiceMuted);
        } catch (failure) {
            setError((failure as Error).message);
        }
    };

    return (
        <div className="flex max-h-[50vh] w-80 max-w-full flex-col gap-3 overflow-y-auto rounded-base border-2 border-border bg-secondary-background p-3 text-foreground shadow-shadow">
            {players.length === 0 && <p className="text-sm">Aucun autre joueur dans la salle.</p>}
            {players.map((player) => {
                const volume = volumes[player.id] ?? 1;
                return (
                    <div key={player.id} className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                            <PlayerAvatar
                                nickname={player.nickname}
                                color={player.color}
                                size="sm"
                            />
                            <span className="min-w-0 flex-1 truncate font-bold text-sm">
                                {player.nickname}
                            </span>
                            {canModerate ? (
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="neutral"
                                    aria-label={`${player.voiceMuted ? "Rendre la parole à" : "Couper pour tous"} ${player.nickname}`}
                                    onClick={() => void toggleForRoom(player)}
                                >
                                    {player.voiceMuted ? "Rendre la parole" : "Couper pour tous"}
                                </Button>
                            ) : (
                                player.voiceMuted && <span className="text-xs">Coupé</span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                size="icon-xs"
                                variant="neutral"
                                aria-pressed={volume === 0}
                                aria-label={`Ne plus entendre ${player.nickname}`}
                                onClick={() => onVolumeChange(player.id, volume === 0 ? 1 : 0)}
                            >
                                {volume === 0 ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
                            </Button>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.05}
                                value={volume}
                                aria-label={`Volume de ${player.nickname}`}
                                aria-valuetext={`${Math.round(volume * 100)} %`}
                                onChange={(event) =>
                                    onVolumeChange(player.id, Number(event.target.value))
                                }
                                className="min-w-0 flex-1 accent-main"
                            />
                        </div>
                        <p className="text-xs">
                            {player.cameraOn ? "Caméra allumée" : "Caméra éteinte"}
                        </p>
                        <CameraActions
                            roomCode={roomCode}
                            sessionToken={sessionToken}
                            player={player}
                            hidden={hiddenCameraIds.includes(player.id)}
                            onHiddenChange={onCameraHiddenChange}
                        />
                    </div>
                );
            })}
            {error && (
                <p role="alert" className="text-sm font-bold">
                    {error}
                </p>
            )}
        </div>
    );
};

export default VoicePlayersPanel;

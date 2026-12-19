import { useId } from "react";
import { Button } from "@/components/ui/button";
import type { useVoiceCamera } from "@/hooks/voice/use-voice-camera";
import CameraVideo from "./camera-video";

type CameraPanelProps = { camera: ReturnType<typeof useVoiceCamera> };

const CameraPanel = ({ camera }: CameraPanelProps) => {
    const selectId = useId();
    const { stream, devices, starting, start } = camera;

    return (
        <div className="flex max-h-[50vh] w-80 max-w-full flex-col gap-3 overflow-y-auto rounded-base border-2 border-border bg-secondary-background p-3 text-foreground text-sm shadow-shadow">
            <p className="font-bold">Qui voit ta caméra ?</p>
            <ul className="flex list-disc flex-col gap-1 pl-4">
                <li>Les joueurs connectés au chat vocal, jamais le public ni l'overlay.</li>
                <li>
                    Seulement à ton tour : quand ta prise est révélée, et pendant que tu imites en
                    Téléphone arabe. Jamais en Son mystère.
                </li>
                <li>Le jeu n'enregistre aucune image, et tu peux la couper à tout moment.</li>
            </ul>
            {stream ? (
                <>
                    <CameraVideo label="Aperçu de ta caméra" source={stream} />
                    <label htmlFor={selectId} className="font-bold">
                        Caméra utilisée
                    </label>
                    <select
                        id={selectId}
                        value={stream.getVideoTracks()[0]?.getSettings().deviceId ?? ""}
                        onChange={(event) => void start(event.target.value)}
                        className="h-10 rounded-base border-2 border-border bg-secondary-background px-3"
                    >
                        {devices.map(({ deviceId, label }, index) => (
                            <option key={deviceId} value={deviceId}>
                                {label || `Caméra ${index + 1}`}
                            </option>
                        ))}
                    </select>
                </>
            ) : (
                <Button type="button" size="sm" disabled={starting} onClick={() => void start()}>
                    {starting ? "Ouverture..." : "Activer ma caméra"}
                </Button>
            )}
        </div>
    );
};

export default CameraPanel;

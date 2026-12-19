import { Settings2, Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { useVoiceCamera } from "@/hooks/voice/use-voice-camera";

type CameraControlsProps = {
    camera: ReturnType<typeof useVoiceCamera>;
    /** Coupé par l'hôte ou un modérateur. */
    blocked: boolean;
    panelShown: boolean;
    onPanelToggle: (shown: boolean) => void;
};

const CameraControls = ({ camera, blocked, panelShown, onPanelToggle }: CameraControlsProps) => {
    if (camera.stream) {
        return (
            <>
                <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Couper la caméra"
                    title="Couper la caméra"
                    onClick={() => {
                        camera.stop();
                        onPanelToggle(false);
                    }}
                >
                    <Video aria-hidden />
                </Button>
                <Button
                    type="button"
                    size="icon-sm"
                    variant="neutral"
                    aria-label="Réglages de la caméra"
                    aria-expanded={panelShown}
                    onClick={() => onPanelToggle(!panelShown)}
                >
                    <Settings2 aria-hidden />
                </Button>
            </>
        );
    }
    const label = blocked ? "Caméra bloquée" : "Caméra";
    return (
        <Button
            type="button"
            size="icon-sm"
            variant="neutral"
            aria-label={label}
            title={label}
            aria-expanded={panelShown}
            disabled={blocked}
            onClick={() => onPanelToggle(!panelShown)}
        >
            <VideoOff aria-hidden />
        </Button>
    );
};

export default CameraControls;

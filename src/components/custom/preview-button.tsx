import { Button } from "@/components/ui/button";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { apiUrl } from "@/lib/api/url";

type PreviewButtonProps = { name: string; previewUrl: string | null };

const PreviewButton = ({ name, previewUrl }: PreviewButtonProps) => {
    const preview = useAudioPlayer(previewUrl && apiUrl(previewUrl), "none");

    return (
        <Button
            type="button"
            size="xs"
            variant="neutral"
            aria-label={`${preview.isPlaying ? "Arrêter" : "Écouter"} l'aperçu de ${name}`}
            disabled={!previewUrl || preview.status === "error"}
            onClick={preview.toggle}
        >
            {preview.isPlaying ? "Stop" : "Écouter"}
        </Button>
    );
};

export default PreviewButton;

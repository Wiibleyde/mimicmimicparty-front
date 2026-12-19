import { Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { apiUrl } from "@/lib/api/url";

type PreviewButtonProps = { name: string; previewUrl: string | null };

const PreviewButton = ({ name, previewUrl }: PreviewButtonProps) => {
    const preview = useAudioPlayer(previewUrl && apiUrl(previewUrl), "none");
    const label = `${preview.isPlaying ? "Arrêter" : "Écouter"} l'aperçu de ${name}`;

    return (
        <Button
            type="button"
            size="icon-sm"
            variant="neutral"
            className="shrink-0 rounded-full"
            aria-label={label}
            title={label}
            disabled={!previewUrl || preview.status === "error"}
            onClick={preview.toggle}
        >
            {preview.isPlaying ? <Square aria-hidden /> : <Play aria-hidden />}
        </Button>
    );
};

export default PreviewButton;

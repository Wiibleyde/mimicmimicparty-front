import { useReportAudio } from "@/hooks/admin/use-admin-reports";

const AdminReportAudio = ({ audioUrl }: { audioUrl: string }) => {
    const audio = useReportAudio(audioUrl);

    if (audio.isError) {
        return (
            <p role="alert" className="text-sm text-red-600">
                {audio.error.message}
            </p>
        );
    }
    if (!audio.data)
        return <p className="text-sm text-muted-foreground">Chargement de l'imitation...</p>;
    return (
        // biome-ignore lint/a11y/useMediaCaption: imitation vocale sans transcription
        <audio controls src={audio.data} aria-label="Imitation signalée" className="w-full" />
    );
};

export default AdminReportAudio;

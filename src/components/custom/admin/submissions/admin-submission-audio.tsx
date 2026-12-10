import { useSubmissionAudio } from "@/hooks/admin/use-submission-audio";

const AdminSubmissionAudio = ({ audioUrl }: { audioUrl: string }) => {
    const { url, error } = useSubmissionAudio(audioUrl);

    if (error) {
        return (
            <p role="alert" className="text-sm text-red-600">
                {error}
            </p>
        );
    }
    if (!url) return <p className="text-sm text-muted-foreground">Chargement de l'audio...</p>;
    // biome-ignore lint/a11y/useMediaCaption: extrait sonore sans transcription
    return <audio controls src={url} className="w-full" />;
};

export default AdminSubmissionAudio;

import { useReportAudio } from "@/hooks/admin/use-admin-reports";
import AdminAudioPlayer from "./admin-audio-player";

const AdminReportAudio = ({ audioUrl }: { audioUrl: string }) => {
    const { objectUrl, error } = useReportAudio(audioUrl);

    if (error) {
        return (
            <p role="alert" className="text-sm text-red-600">
                {error.message}
            </p>
        );
    }
    if (!objectUrl) {
        return <p className="text-sm text-muted-foreground">Chargement de l'imitation...</p>;
    }
    return <AdminAudioPlayer src={objectUrl} label="Imitation signalée" />;
};

export default AdminReportAudio;

import AdminErrorText from "@/components/custom/admin/admin-error-text";
import AudioPlayer from "@/components/custom/audio-player";
import { useAdminAudio } from "@/hooks/admin/use-admin-audio";

type AdminAudioProps = {
    audioUrl: string;
    label: string;
    loadingLabel: string;
    unavailableMessage: string;
};

const AdminAudio = ({ audioUrl, label, loadingLabel, unavailableMessage }: AdminAudioProps) => {
    const { objectUrl, error } = useAdminAudio(audioUrl, unavailableMessage);

    if (error) return <AdminErrorText message={error.message} />;
    if (!objectUrl) return <p className="text-sm text-muted-foreground">{loadingLabel}</p>;
    return <AudioPlayer src={objectUrl} label={label} />;
};

export default AdminAudio;

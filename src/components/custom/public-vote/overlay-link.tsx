import { useQuery } from "@tanstack/react-query";
import CopyButton from "@/components/custom/copy-button";
import { fetchOverlayToken } from "@/lib/api/audience";
import { getLobbySession } from "@/lib/lobby/session";
import { paths } from "@/lib/paths";

const OverlayLink = ({ roomCode }: { roomCode: string }) => {
    const { data, isError } = useQuery({
        queryKey: ["overlay-token", roomCode],
        queryFn: () => fetchOverlayToken(roomCode, getLobbySession(roomCode)?.sessionToken ?? ""),
        retry: false,
    });

    if (isError) return <p role="alert">Lien de l'overlay indisponible.</p>;
    if (!data) return null;
    return (
        <>
            <CopyButton
                value={`${window.location.origin}${paths.overlay}/${roomCode}?token=${encodeURIComponent(data.token)}`}
                label="Copier le lien de l'overlay OBS"
            />
            <p className="text-xs text-muted-foreground">
                À coller dans une source navigateur OBS, en 1920 x 1080.
            </p>
        </>
    );
};

export default OverlayLink;

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { getLobbySession } from "@/lib/lobby/session";
import { paths } from "@/lib/paths";

const GuestSignupButton = ({ roomCode }: { roomCode: string }) => {
    const { account, loading } = useAuth();

    if (loading || account) return null;

    const pseudo = getLobbySession(roomCode)?.pseudo;
    const query = pseudo ? `?pseudo=${encodeURIComponent(pseudo)}` : "";

    return (
        <Button
            variant="neutral"
            size="sm"
            nativeButton={false}
            render={<a href={`${paths.register}${query}`} target="_blank" rel="noopener" />}
        >
            Créer un compte
        </Button>
    );
};

export default GuestSignupButton;

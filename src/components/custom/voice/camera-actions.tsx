import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import ConfirmButton from "@/components/custom/confirm-button";
import { Button } from "@/components/ui/button";
import { reportCamera } from "@/lib/api/reports";

type CameraActionsProps = {
    roomCode: string;
    sessionToken: string;
    player: { id: string; nickname: string };
    hidden: boolean;
    onHiddenChange: (playerId: string, hidden: boolean) => void;
};

const CameraActions = ({
    roomCode,
    sessionToken,
    player,
    hidden,
    onHiddenChange,
}: CameraActionsProps) => {
    const [reporting, setReporting] = useState(false);
    const [outcome, setOutcome] = useState<string | null>(null);

    const report = async () => {
        setReporting(true);
        try {
            await reportCamera(roomCode, sessionToken, player.id);
            onHiddenChange(player.id, true);
            setOutcome("Signalement envoyé, caméra masquée.");
        } catch (error) {
            setOutcome((error as Error).message);
        }
        setReporting(false);
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Button
                type="button"
                size="xs"
                variant="neutral"
                aria-label={`${hidden ? "Afficher" : "Masquer"} la caméra de ${player.nickname}`}
                onClick={() => onHiddenChange(player.id, !hidden)}
            >
                {hidden ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
                {hidden ? "Afficher" : "Masquer"}
            </Button>
            <ConfirmButton
                label="Signaler"
                target={`la caméra de ${player.nickname}`}
                disabled={reporting}
                onConfirm={() => void report()}
            />
            {outcome && (
                <p role="status" className="w-full text-xs">
                    {outcome}
                </p>
            )}
        </div>
    );
};

export default CameraActions;

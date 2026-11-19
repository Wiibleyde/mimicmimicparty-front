import FormErrorBanner from "@/components/custom/form-error-banner";
import { Button } from "@/components/ui/button";
import { hostStartHint } from "@/lib/lobby/waiting-room";

type LobbyHostControlsProps = {
    otherPlayersCount: number;
    notReadyCount: number;
    starting: boolean;
    startError: string | null;
    onStart: () => void;
};

const LobbyHostControls = ({
    otherPlayersCount,
    notReadyCount,
    starting,
    startError,
    onStart,
}: LobbyHostControlsProps) => (
    <>
        <p className="text-sm text-muted-foreground">
            {hostStartHint(otherPlayersCount, notReadyCount)}
        </p>
        {startError && (
            <FormErrorBanner title="Impossible de lancer la partie" description={startError} />
        )}
        <Button
            type="button"
            size="lg"
            className="w-full text-base"
            disabled={otherPlayersCount === 0 || notReadyCount > 0 || starting}
            onClick={onStart}
        >
            {starting ? "Lancement…" : "Lancer la partie"}
        </Button>
    </>
);

export default LobbyHostControls;

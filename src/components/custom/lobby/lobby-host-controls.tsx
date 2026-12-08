import FormErrorBanner from "@/components/custom/form-error-banner";
import { Button } from "@/components/ui/button";
import { hostStartHint } from "@/lib/lobby/waiting-room";

type LobbyHostControlsProps = {
    otherPlayersCount: number;
    notReadyNames: string[];
    starting: boolean;
    startError: string | null;
    onStart: () => void;
};

const LobbyHostControls = ({
    otherPlayersCount,
    notReadyNames,
    starting,
    startError,
    onStart,
}: LobbyHostControlsProps) => (
    <>
        {startError && (
            <FormErrorBanner title="Impossible de lancer la partie" description={startError} />
        )}
        <Button
            type="button"
            size="lg"
            className="w-full text-base"
            disabled={otherPlayersCount === 0 || notReadyNames.length > 0 || starting}
            onClick={onStart}
        >
            {starting ? "Lancement…" : "Lancer la partie"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
            {hostStartHint(otherPlayersCount, notReadyNames)}
        </p>
    </>
);

export default LobbyHostControls;

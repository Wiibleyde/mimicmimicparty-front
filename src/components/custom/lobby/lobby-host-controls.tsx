import FormErrorBanner from "@/components/custom/form-error-banner";
import { Button } from "@/components/ui/button";
import { hostStartHint } from "@/lib/lobby/waiting-room";

type LobbyHostControlsProps = {
    otherPlayersCount: number;
    notReadyNames: string[];
    modeBlocker: string | null;
    starting: boolean;
    startError: string | null;
    onStart: () => void;
};

const LobbyHostControls = ({
    otherPlayersCount,
    notReadyNames,
    modeBlocker,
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
            className="w-full text-base font-bold"
            disabled={
                otherPlayersCount === 0 ||
                notReadyNames.length > 0 ||
                modeBlocker !== null ||
                starting
            }
            onClick={onStart}
        >
            {starting ? "Lancement…" : "Lancer la partie"}
        </Button>
        <p role="status" className="text-center text-sm font-medium">
            {modeBlocker ?? hostStartHint(otherPlayersCount, notReadyNames)}
        </p>
    </>
);

export default LobbyHostControls;

import FormErrorBanner from "@/components/custom/form-error-banner";
import { Button } from "@/components/ui/button";
import { hostStartHint } from "@/lib/lobby/waiting-room";

const NO_PACK_HINT = "Choisis au moins un pack de sons.";

type LobbyHostControlsProps = {
    otherPlayersCount: number;
    notReadyNames: string[];
    starting: boolean;
    noPackSelected: boolean;
    startError: string | null;
    onStart: () => void;
};

const LobbyHostControls = ({
    otherPlayersCount,
    notReadyNames,
    starting,
    noPackSelected,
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
            disabled={
                otherPlayersCount === 0 || notReadyNames.length > 0 || noPackSelected || starting
            }
            onClick={onStart}
        >
            {starting ? "Lancement…" : "Lancer la partie"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
            {noPackSelected ? NO_PACK_HINT : hostStartHint(otherPlayersCount, notReadyNames)}
        </p>
    </>
);

export default LobbyHostControls;

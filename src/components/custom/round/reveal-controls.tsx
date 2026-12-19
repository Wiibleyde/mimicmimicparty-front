import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export type RevealHostControls = {
    onNext: () => void;
    advancing: boolean;
    onRevealPlayer: (playerId: string) => void;
    previousPlayerId: string | null;
};

type RevealControlsProps = { controls: RevealHostControls; isLast: boolean };

const RevealControls = ({ controls, isLast }: RevealControlsProps) => {
    const { previousPlayerId, onRevealPlayer, advancing, onNext } = controls;
    return (
        <div className="flex w-full justify-center gap-3">
            {previousPlayerId && (
                <Button variant="neutral" onClick={() => onRevealPlayer(previousPlayerId)}>
                    <ChevronLeft aria-hidden />
                    Précédent
                </Button>
            )}
            <Button disabled={advancing} onClick={onNext}>
                {isLast ? "Voir le classement" : "Prise suivante"}
                <ChevronRight aria-hidden />
            </Button>
        </div>
    );
};

export default RevealControls;

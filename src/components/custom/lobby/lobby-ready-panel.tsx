import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

type LobbyReadyPanelProps = {
    ready: boolean;
    onToggle: () => void;
};

const LobbyReadyPanel = ({ ready, onToggle }: LobbyReadyPanelProps) => (
    <>
        <Button
            type="button"
            size="lg"
            variant={ready ? "neutral" : "default"}
            className="w-full text-base font-bold"
            onClick={onToggle}
        >
            {ready ? "Annuler, je ne suis plus prêt·e" : "Je suis prêt·e"}
        </Button>
        <p
            role="status"
            className="flex items-center justify-center gap-1.5 text-center text-sm font-medium"
        >
            {ready ? (
                <>
                    <Check className="size-4" aria-hidden />
                    C'est noté, l'hôte va lancer la partie.
                </>
            ) : (
                "L'hôte attend que tout le monde soit prêt."
            )}
        </p>
    </>
);

export default LobbyReadyPanel;

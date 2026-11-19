import SoundWaveBars from "@/components/custom/sound-wave-bars";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WAIT_INDICATOR_BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

type LobbyReadyPanelProps = {
    ready: boolean;
    onToggle: () => void;
};

const LobbyReadyPanel = ({ ready, onToggle }: LobbyReadyPanelProps) => (
    <>
        <div className="flex w-full items-center gap-2.5">
            <SoundWaveBars heights={WAIT_INDICATOR_BAR_HEIGHTS} barClassName="w-1.5 bg-main" />
            <p className="flex-1 text-sm text-muted-foreground">
                En attente que l'hôte lance la partie…
            </p>
        </div>
        <Button
            type="button"
            size="lg"
            className={cn("w-full text-base", ready && "bg-chart-4 text-main-foreground")}
            onClick={onToggle}
        >
            {ready ? "Plus prêt·e" : "Je suis prêt·e"}
        </Button>
    </>
);

export default LobbyReadyPanel;

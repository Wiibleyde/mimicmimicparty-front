import SoundWaveBars from "@/components/custom/sound-wave-bars";
import ConnectionBanner from "./connection-banner";

const BAR_HEIGHTS = [5, 19, 8, 8, 7];

type ConnectionLostToastProps = {
    retryInMs: number | null;
    onRetry: () => void;
};

const ConnectionLostToast = ({ retryInMs, onRetry }: ConnectionLostToastProps) => {
    const retryInSeconds = retryInMs !== null ? Math.ceil(retryInMs / 1000) : null;

    return (
        <ConnectionBanner
            title="Connexion perdue"
            detail={
                retryInSeconds !== null
                    ? `On se reconnecte… nouvel essai dans ${retryInSeconds} s.`
                    : "On se reconnecte…"
            }
            actionLabel="Réessayer"
            onAction={onRetry}
        >
            <SoundWaveBars
                heights={BAR_HEIGHTS}
                barClassName="w-1.25 bg-foreground"
                className="shrink-0"
            />
        </ConnectionBanner>
    );
};

export default ConnectionLostToast;

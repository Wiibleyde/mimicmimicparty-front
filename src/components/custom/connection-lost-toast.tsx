import { Button } from "@/components/ui/button";

const BAR_HEIGHTS = [5, 19, 8, 8, 7];

type ConnectionLostToastProps = {
    retryInMs: number | null;
    onRetry: () => void;
};

const ConnectionLostToast = ({ retryInMs, onRetry }: ConnectionLostToastProps) => {
    const retryInSeconds = retryInMs !== null ? Math.ceil(retryInMs / 1000) : null;

    return (
        <div
            role="status"
            className="fixed inset-x-5 top-5 z-50 flex items-center gap-3 rounded-base border-2 border-border bg-chart-2 py-3 pr-3 pl-4 shadow-shadow lg:inset-x-auto lg:left-1/2 lg:w-full lg:max-w-140 lg:-translate-x-1/2"
        >
            <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
                {BAR_HEIGHTS.map((height, index) => (
                    <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                        key={index}
                        className="w-1.25 shrink-0 origin-center animate-sound-wave rounded-[3px] bg-foreground"
                        style={{ height, animationDelay: `${index * 0.12}s` }}
                    />
                ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col text-foreground">
                <p className="font-bold text-base">Connexion perdue</p>
                <p className="text-sm">
                    {retryInSeconds !== null
                        ? `On se reconnecte… nouvel essai dans ${retryInSeconds} s.`
                        : "On se reconnecte…"}
                </p>
            </div>
            <Button type="button" size="sm" variant="neutral" onClick={onRetry}>
                Réessayer
            </Button>
        </div>
    );
};

export default ConnectionLostToast;

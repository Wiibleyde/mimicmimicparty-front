import { Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import { Button } from "@/components/ui/button";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";

const DASH_COUNT = 44;
const TALL_DASH_PERIOD = 11;
const TALL_DASH_OFFSET = 5;

const TILES: { label: string; color: string; rotation: string }[] = [
    { label: "4", color: "bg-chart-1", rotation: "rotate-[6deg]" },
    { label: "0", color: "bg-chart-2", rotation: "-rotate-[4deg]" },
    { label: "4", color: "bg-chart-3", rotation: "rotate-[3deg]" },
];

const NotFoundPage = () => {
    return (
        <PageLayout className="flex w-full flex-1 flex-col items-center justify-center gap-7 px-5 text-center">
            <div className="flex items-center gap-2 md:gap-4">
                {TILES.map(({ label, color, rotation }, index) => (
                    <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: tuiles statiques, jamais réordonnées
                        key={index}
                        className={cn(
                            "flex h-27.5 w-24 items-center justify-center rounded-base border-2 border-border font-grotesque font-extrabold text-6xl leading-none tracking-tight shadow-shadow md:h-[172.5px] md:w-37.5 md:text-[130px] md:tracking-[-2.6px]",
                            color,
                            rotation,
                        )}
                    >
                        {label}
                    </div>
                ))}
            </div>

            <img
                src="/mimi-lost.svg"
                alt=""
                width={120}
                height={120}
                className="select-none"
                draggable={false}
            />

            <h1 className="font-grotesque text-3xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground md:text-5xl">
                Cette page s'est fait saboter.
            </h1>
            <p className="max-w-140 text-base text-muted-foreground">
                Le lien est cassé, ou la salle n'existe plus. Mimi a cherché partout, il n'a trouvé
                qu'un écho.
            </p>

            <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: DASH_COUNT }, (_, index) => (
                    <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: tirets décoratifs statiques
                        key={index}
                        className={cn(
                            "w-1.25 rounded-xs bg-muted-foreground opacity-50",
                            index % TALL_DASH_PERIOD === TALL_DASH_OFFSET ? "h-3.5" : "h-1",
                        )}
                    />
                ))}
            </div>

            <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
                <Button size="lg" nativeButton={false} render={<Link to="/" />}>
                    Retour à l'accueil
                </Button>
                <Button
                    variant="neutral"
                    size="lg"
                    nativeButton={false}
                    render={<Link to={paths.joinRoom} />}
                >
                    Rejoindre avec un code
                </Button>
            </div>
        </PageLayout>
    );
};

export default NotFoundPage;

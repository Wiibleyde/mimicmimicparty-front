import { Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import { Button } from "@/components/ui/button";

const GameStartedScreen = () => {
    return (
        <PageLayout className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12">
            <div className="flex w-full flex-1 flex-col gap-5 md:w-[520px] md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow">
                <img
                    src="/mimi-saboted.svg"
                    alt=""
                    width={120}
                    height={120}
                    className="select-none"
                    draggable={false}
                />
                <h1 className="font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground">
                    La partie a déjà commencé
                </h1>
                <p className="text-base text-muted-foreground">
                    Cette salle a déjà lancé sa partie. Reviens un peu plus tard, ou demande à
                    l'hôte un nouveau lien pour la prochaine.
                </p>
                <div className="flex w-full flex-col gap-3">
                    <Button size="lg" className="w-full">
                        Attendre la prochaine partie
                    </Button>
                    <Button
                        variant="neutral"
                        size="lg"
                        className="w-full"
                        nativeButton={false}
                        render={<Link to="/" />}
                    >
                        Retour à l'accueil
                    </Button>
                </div>
            </div>
        </PageLayout>
    );
};

export default GameStartedScreen;

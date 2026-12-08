import { Link } from "@tanstack/react-router";
import CenteredPage, { centeredCardClassName } from "@/components/custom/centered-page";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";

const GameStartedScreen = () => {
    return (
        <CenteredPage>
            <div className={centeredCardClassName()}>
                <img
                    src="/mimi-saboted.svg"
                    alt=""
                    width={120}
                    height={120}
                    className="select-none"
                    draggable={false}
                />
                <PageTitle>La partie a déjà commencé</PageTitle>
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
        </CenteredPage>
    );
};

export default GameStartedScreen;

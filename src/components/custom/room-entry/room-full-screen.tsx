import { Link } from "@tanstack/react-router";
import CenteredPage, { centeredCardClassName } from "@/components/custom/centered-page";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { paths } from "@/lib/paths";

const RoomFullScreen = () => {
    return (
        <CenteredPage>
            <div className={centeredCardClassName()}>
                <img
                    src="/mimi-lost.svg"
                    alt=""
                    width={120}
                    height={120}
                    className="select-none"
                    draggable={false}
                />
                <PageTitle>La salle est pleine</PageTitle>
                <p className="text-base text-muted-foreground">
                    Cette salle a atteint sa capacité maximale. Crée ta propre salle, ou retente un
                    peu plus tard.
                </p>
                <div className="flex w-full flex-col gap-3">
                    <Button size="lg" nativeButton={false} render={<Link to={paths.createRoom} />}>
                        Créer ma salle
                    </Button>
                    <Button
                        variant="neutral"
                        size="lg"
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

export default RoomFullScreen;

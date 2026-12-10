import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import HowToPlayDialogContent from "@/components/custom/home/how-to-play-dialog";
import SoundToImitateCard from "@/components/custom/home/sound-to-imitate-card";
import PageLayout from "@/components/custom/page-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useMicrophone } from "@/hooks/mic/use-microphone";
import { paths } from "@/lib/paths";

export const Route = createFileRoute("/")({
    component: HomePage,
});

function HomePage() {
    const { release } = useMicrophone();
    useEffect(() => release(), [release]);

    return (
        <PageLayout
            className="flex w-[92%] flex-1 flex-col items-stretch gap-5 py-5 lg:flex-row lg:items-center lg:gap-16 lg:py-8"
            headerButtons={[
                <Dialog key="how-to-play">
                    <DialogTrigger
                        render={<Button variant="neutral" size="sm" aria-label="Comment jouer ?" />}
                    >
                        <span className="lg:hidden">?</span>
                        <span className="hidden lg:inline">Comment jouer ?</span>
                    </DialogTrigger>
                    <HowToPlayDialogContent />
                </Dialog>,
                <AccountHeaderButton key="account" />,
            ]}
        >
            <SoundToImitateCard
                soundName="chèvre en colère"
                className="order-first w-full lg:order-last lg:m-2 lg:w-115 lg:shrink-0 lg:rotate-2"
            />
            <section className="flex min-w-0 flex-1 flex-col items-start gap-5 lg:gap-6">
                <Badge className="bg-chart-2 text-sm leading-[1.45] text-main-foreground">
                    Jeu vocal · 2 à 8 joueurs · 10 min
                </Badge>
                <h1 className="font-heading text-5xl leading-[1.1] font-bold tracking-[-0.01em] sm:text-7xl lg:text-[80px] lg:leading-none lg:font-extrabold lg:tracking-[-0.02em]">
                    Tu entends un son. Tu as une seule prise.
                </h1>
                <p className="text-base leading-normal text-muted-foreground lg:hidden">
                    Imite-le avec ta voix. L'IA note, la roue distribue bonus et sabotages.
                </p>
                <p className="hidden text-base leading-normal text-muted-foreground lg:block">
                    Imite-le avec ta voix. Une IA note ta mélodie, ton rythme et tes attaques, puis
                    la roue distribue bonus et sabotages. Personne ne s'en sort bien. C'est tout
                    l'intérêt.
                </p>
                <div className="mt-auto flex w-full flex-col gap-4 lg:mt-0 lg:w-auto lg:flex-row">
                    <Button size="lg" nativeButton={false} render={<Link to={paths.createRoom} />}>
                        Créer une salle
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
                <p className="hidden text-sm leading-[1.45] text-muted-foreground lg:block">
                    Tu as reçu un lien ? Ouvre-le, tu arriveras directement dans la salle.
                </p>
            </section>
        </PageLayout>
    );
}

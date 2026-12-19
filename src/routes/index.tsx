import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import HowToPlayDialogContent from "@/components/custom/home/how-to-play-dialog";
import SoundToImitateCard from "@/components/custom/home/sound-to-imitate-card";
import PageLayout from "@/components/custom/page-layout";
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
            className="flex w-full flex-1 flex-col items-center gap-10 lg:flex-row lg:gap-14"
            headerButtons={[<AccountHeaderButton key="account" />]}
        >
            <section className="flex w-full min-w-0 flex-1 flex-col items-start gap-5 lg:gap-6">
                <h1 className="font-grotesque text-5xl leading-none font-extrabold tracking-[-0.02em] text-balance sm:text-6xl xl:text-7xl">
                    Tu entends un son. Tu as un seul essai.
                </h1>
                <p className="max-w-lg text-lg text-muted-foreground">
                    Imite-le avec ta voix, on compare ta mélodie et ton rythme à l'original. Le plus
                    ressemblant gagne, le plus raté fait rire tout le monde.
                </p>
                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
                    <Button
                        size="lg"
                        className="h-13 text-base font-bold"
                        nativeButton={false}
                        render={<Link to={paths.createRoom} />}
                    >
                        Créer une salle
                    </Button>
                    <Button
                        variant="neutral"
                        size="lg"
                        className="h-13 text-base font-bold"
                        nativeButton={false}
                        render={<Link to={paths.joinRoom} />}
                    >
                        Rejoindre avec un code
                    </Button>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <p>2 à 8 joueurs, 10 minutes, sans compte.</p>
                    <Dialog>
                        <DialogTrigger
                            render={
                                <button
                                    type="button"
                                    className="rounded-base font-bold text-foreground underline underline-offset-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                                />
                            }
                        >
                            Comment jouer ?
                        </DialogTrigger>
                        <HowToPlayDialogContent />
                    </Dialog>
                </div>
            </section>
            <SoundToImitateCard className="w-full max-w-md lg:mr-3 lg:w-105 lg:shrink-0 lg:rotate-2" />
        </PageLayout>
    );
}

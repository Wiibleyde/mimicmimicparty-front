import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { STEPS } from "@/components/custom/home/how-to-play-content";
import HowToPlaySabotages from "@/components/custom/home/how-to-play-sabotages";
import HowToPlayStepCard from "@/components/custom/home/how-to-play-step-card";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent } from "@/components/ui/dialog";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";

export default function HowToPlayDialogContent() {
    return (
        <DialogContent
            className={cn(
                "inset-x-0 top-auto bottom-0 left-0 flex w-full max-w-none translate-x-0 translate-y-0 flex-col gap-3 rounded-t-base rounded-b-none px-5 pt-3.5 pb-8.5",
                "max-h-[90dvh] overflow-y-auto bg-background sm:max-w-none",
                "lg:inset-auto lg:w-[calc(100%-4rem)] lg:max-w-6xl lg:top-1/2 lg:left-1/2 lg:max-h-none lg:translate-x-[-50%] lg:translate-y-[-50%] lg:gap-5 lg:overflow-visible lg:rounded-base lg:px-9 lg:py-8",
            )}
            showCloseButton={false}
        >
            <div className="h-1.25 w-11 shrink-0 self-center rounded-full bg-muted-foreground lg:hidden" />

            <div className="flex w-full items-start gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <h2 className="font-grotesque text-4xl font-bold leading-[1.1] tracking-[-0.01em] text-foreground lg:text-5xl">
                        Comment jouer ?
                    </h2>
                </div>
                <DialogClose
                    render={
                        <Button variant="neutral" size="sm" aria-label="Fermer">
                            <X />
                        </Button>
                    }
                />
            </div>

            <div className="grid w-full grid-cols-1 gap-2 lg:grid-cols-4 lg:gap-4">
                {STEPS.map((step) => (
                    <HowToPlayStepCard key={step.number} {...step} />
                ))}
            </div>

            <HowToPlaySabotages />

            <div className="flex w-full flex-col-reverse gap-3 lg:flex-row lg:items-center">
                <p className="flex-1 text-sm text-muted-foreground">
                    Tes imitations sont supprimées après la manche, sauf si tu choisis de les garder
                    ou si l'une d'elles est signalée.
                </p>
                <DialogClose
                    render={
                        <Button variant="neutral" className="w-full lg:w-auto">
                            Compris
                        </Button>
                    }
                />
                <Button
                    className="w-full lg:w-auto"
                    nativeButton={false}
                    render={<Link to={paths.createRoom} />}
                >
                    Créer une salle
                </Button>
            </div>
        </DialogContent>
    );
}

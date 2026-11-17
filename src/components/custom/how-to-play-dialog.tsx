import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent } from "@/components/ui/dialog";
import { paths } from "@/lib/paths";
import { cn } from "@/lib/utils";

const STEPS = [
    {
        number: 1,
        title: "Écoute",
        description: "Un son passe deux fois. Chèvre, klaxon, machine à café… retiens-le bien.",
        descriptionMobile: "Un son passe deux fois. Retiens-le bien.",
        icon: "/how-to-play/step-ecoute.svg",
        color: "bg-chart-3",
        rotation: "rotate-3",
    },
    {
        number: 2,
        title: "Imite",
        description: "Une seule prise de 5 secondes avec ta voix. Pas de reprise, aucune pitié.",
        descriptionMobile: "Une seule prise de 5 s. Aucune reprise.",
        icon: "/how-to-play/step-imite.svg",
        color: "bg-chart-1",
        rotation: "-rotate-3",
    },
    {
        number: 3,
        title: "La note",
        description:
            "L'IA compare ta mélodie, ton rythme et tes attaques. Pas ta voix : tout le monde a sa chance.",
        descriptionMobile: "L'IA note mélodie, rythme et attaques. Pas ta voix.",
        icon: "/how-to-play/step-note.svg",
        color: "bg-chart-2",
        rotation: "rotate-3",
    },
    {
        number: 4,
        title: "La roue",
        description:
            "Entre les manches, elle distribue des points, des multiplicateurs… et des sabotages.",
        descriptionMobile: "Points, multiplicateurs… et sabotages.",
        icon: "/how-to-play/step-roue.svg",
        color: "bg-chart-4",
        rotation: "-rotate-3",
    },
] as const;

const SABOTAGES = [
    {
        label: "Saturé",
        color: "bg-chart-1",
        icon: "/how-to-play/sabotage-sature.svg",
    },
    {
        label: "Écho",
        color: "bg-chart-2",
        icon: "/how-to-play/sabotage-echo.svg",
    },
    {
        label: "Pitch",
        color: "bg-chart-3",
        icon: "/how-to-play/sabotage-pitch.svg",
    },
    {
        label: "Découpé",
        color: "bg-chart-4",
        icon: "/how-to-play/sabotage-decoupe.svg",
    },
    { label: "Pet", color: "bg-chart-5", icon: "/how-to-play/sabotage-pet.svg" },
] as const;

const META = [
    "2 à 8 joueurs",
    "~10 min par partie",
    "Micro requis",
    "Ta voix reste dans ton navigateur",
];

export function HowToPlayDialogContent() {
    return (
        <DialogContent
            className={cn(
                "inset-x-0 top-auto bottom-0 left-0 flex w-full max-w-none translate-x-0 translate-y-0 flex-col gap-3 rounded-t-base rounded-b-none px-5 pt-3.5 pb-8.5",
                "max-h-[90dvh] overflow-y-auto bg-background sm:max-w-none",
                "lg:inset-auto lg:top-1/2 lg:left-1/2 lg:max-h-none lg:translate-x-[-50%] lg:translate-y-[-50%] lg:gap-5 lg:overflow-visible lg:rounded-base lg:px-9 lg:py-8",
            )}
            showCloseButton={false}
        >
            <div className="h-1.25 w-11 shrink-0 self-center rounded-full bg-muted-foreground lg:hidden" />

            <div className="flex w-full items-start gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <p className="font-mono text-xs font-bold uppercase leading-[1.3] tracking-[0.12em] text-muted-foreground lg:hidden">
                        2 à 8 joueurs · ~10 min
                    </p>
                    <p className="hidden font-mono text-xs font-bold uppercase leading-[1.3] tracking-[0.12em] text-muted-foreground lg:block">
                        Règles · 30 secondes de lecture
                    </p>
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
                {STEPS.map(
                    ({ number, title, description, descriptionMobile, icon, color, rotation }) => (
                        <div
                            key={number}
                            className="flex items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background p-2.5 lg:flex-col lg:items-start lg:p-4"
                        >
                            <div
                                className={cn(
                                    "flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border shadow-shadow lg:size-14",
                                    color,
                                    rotation,
                                )}
                            >
                                <img
                                    src={icon}
                                    alt=""
                                    className="size-5 max-w-none object-contain lg:size-7"
                                    width={28}
                                    height={28}
                                />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-none">
                                <div className="flex items-center gap-2">
                                    <p className="font-mono text-xl font-bold text-muted-foreground">
                                        {number}
                                    </p>
                                    <p className="font-grotesque text-xl font-bold text-foreground lg:text-2xl">
                                        {title}
                                    </p>
                                </div>
                                <p className="text-sm leading-[1.45] text-foreground lg:hidden">
                                    {descriptionMobile}
                                </p>
                                <p className="hidden text-sm leading-[1.45] text-foreground lg:block">
                                    {description}
                                </p>
                            </div>
                        </div>
                    ),
                )}
            </div>

            <div className="flex w-full flex-col items-start gap-2 rounded-base border-2 border-border bg-chart-5 px-4 py-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3.5 lg:py-3">
                <div className="flex flex-col gap-0.5 text-foreground">
                    <p className="text-base font-bold leading-[1.5]">Les sabotages</p>
                    <p className="hidden text-sm leading-[1.45] lg:block">
                        Ta prochaine prise peut revenir…
                    </p>
                </div>
                <div className="flex w-full flex-wrap items-start gap-1.5 lg:w-auto lg:flex-1 lg:justify-end">
                    {SABOTAGES.map(({ label, color, icon }) => (
                        <Badge
                            key={label}
                            className={cn(
                                "gap-2 px-3 py-1 text-base font-bold text-foreground",
                                color,
                            )}
                        >
                            <img
                                src={icon}
                                alt=""
                                className="size-[18px] max-w-none object-contain"
                            />
                            {label}
                        </Badge>
                    ))}
                </div>
            </div>

            <div className="hidden w-full flex-wrap gap-1.5 lg:flex">
                {META.map((label) => (
                    <Badge key={label} variant="neutral" className="text-sm text-foreground">
                        {label}
                    </Badge>
                ))}
            </div>

            <div className="flex w-full flex-col-reverse gap-3 lg:flex-row lg:items-center">
                <p className="hidden flex-1 text-base font-bold leading-[1.5] text-muted-foreground lg:block">
                    Personne ne s'en sort bien. C'est tout l'intérêt.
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

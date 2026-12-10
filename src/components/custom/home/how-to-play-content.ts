export const STEPS = [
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
            "Avant chaque manche, elle tire des points, un multiplicateur… ou un sabotage.",
        descriptionMobile: "Points, multiplicateurs… et sabotages.",
        icon: "/how-to-play/step-roue.svg",
        color: "bg-chart-4",
        rotation: "-rotate-3",
    },
] as const;

export const META = [
    "2 à 8 joueurs",
    "~10 min par partie",
    "Micro requis",
    "Ta voix reste dans ton navigateur",
];

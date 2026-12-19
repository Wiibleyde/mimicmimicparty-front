export const STEPS = [
    {
        number: 1,
        title: "Écoute",
        description: "Un son passe une fois. Chèvre, klaxon, machine à café… retiens-le bien.",
        descriptionMobile: "Un son passe une fois. Retiens-le bien.",
        icon: "/how-to-play/step-ecoute.svg",
        color: "bg-chart-3",
        rotation: "rotate-3",
    },
    {
        number: 2,
        title: "Imite",
        description: "Un seul essai avec ta voix. Pas de reprise, aucune pitié.",
        descriptionMobile: "Un seul essai, avec ta voix.",
        icon: "/how-to-play/step-imite.svg",
        color: "bg-chart-1",
        rotation: "-rotate-3",
    },
    {
        number: 3,
        title: "Compare",
        description:
            "On compare ta mélodie et ton rythme à l'original, pas ta voix : tout le monde a sa chance.",
        descriptionMobile: "Mélodie et rythme comptent. Pas ta voix.",
        icon: "/how-to-play/step-note.svg",
        color: "bg-chart-2",
        rotation: "rotate-3",
    },
    {
        number: 4,
        title: "La roue",
        description: "En option : avant chaque manche, elle tire un bonus ou un sabotage.",
        descriptionMobile: "En option : un bonus ou un sabotage par manche.",
        icon: "/how-to-play/step-roue.svg",
        color: "bg-chart-4",
        rotation: "-rotate-3",
    },
] as const;

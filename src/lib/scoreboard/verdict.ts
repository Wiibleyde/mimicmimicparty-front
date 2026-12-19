const VERDICTS = [
    { minScore: 85, label: "Imitation bluffante !", mascot: "/blob/win.svg" },
    { minScore: 70, label: "Belle imitation", mascot: "/blob/win.svg" },
    { minScore: 50, label: "Pas mal du tout", mascot: "/blob/ready.svg" },
    { minScore: 30, label: "On reconnaît à peine", mascot: "/blob/saboted.svg" },
    { minScore: 0, label: "Ça ne ressemble à rien", mascot: "/blob/lost.svg" },
] as const;

export const verdictOf = (score: number) =>
    VERDICTS.find(({ minScore }) => score >= minScore) ?? VERDICTS[VERDICTS.length - 1];

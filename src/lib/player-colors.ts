export const PLAYER_COLORS = [
    { id: "chart-1", label: "Rose", className: "bg-chart-1" },
    { id: "chart-2", label: "Jaune", className: "bg-chart-2" },
    { id: "chart-3", label: "Bleu", className: "bg-chart-3" },
    { id: "chart-4", label: "Vert", className: "bg-chart-4" },
    { id: "chart-5", label: "Violet", className: "bg-chart-5" },
    { id: "chart-6", label: "Orange", className: "bg-chart-6" },
    { id: "chart-7", label: "Turquoise", className: "bg-chart-7" },
    { id: "chart-8", label: "Marron", className: "bg-chart-8" },
] as const;

export type PlayerColorId = (typeof PLAYER_COLORS)[number]["id"];

export const DEFAULT_PLAYER_COLOR: PlayerColorId = "chart-1";

export const playerColorClassName = (color: PlayerColorId) =>
    PLAYER_COLORS.find((c) => c.id === color)?.className ?? "bg-chart-1";

export const firstFreeColor = (takenColors: readonly PlayerColorId[]): PlayerColorId =>
    PLAYER_COLORS.find((c) => !takenColors.includes(c.id))?.id ?? DEFAULT_PLAYER_COLOR;

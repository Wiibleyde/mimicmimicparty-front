export const WHEEL_INK = "#1B1035";
export const WHEEL_CENTER_X = 110;
export const WHEEL_CENTER_Y = 130;
export const WHEEL_RADIUS = 98;
export const WHEEL_LABEL_RADIUS = 62; // milieu entre le moyeu (26) et le bord (98)
const LABEL_LENGTH = 58; // longueur disponible le long du rayon
const MAX_LABEL_FONT_SIZE = 14;
const LABEL_ARC_RATIO = 0.45;
const CHAR_WIDTH_RATIO = 0.6;
const FULL_TURN = 360;

export const point = (deg: number, radius = WHEEL_RADIUS): [number, number] => {
    const angle = ((deg - 90) * Math.PI) / 180;
    return [WHEEL_CENTER_X + radius * Math.cos(angle), WHEEL_CENTER_Y + radius * Math.sin(angle)];
};

export const slicePath = (start: number, end: number) => {
    const [x1, y1] = point(start);
    const [x2, y2] = point(end);
    return `M${WHEEL_CENTER_X} ${WHEEL_CENTER_Y} L${x1} ${y1} A${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 0 1 ${x2} ${y2} Z`;
};

/** Le pointeur est en haut : la case gagnante est celle qui se trouve à -angle. */
export const winningIndex = (angle: number, count: number) => {
    const normalized = ((-angle % FULL_TURN) + FULL_TURN) % FULL_TURN;
    return Math.floor(normalized / (FULL_TURN / count)) % count;
};

/** Angle qui amène le milieu de la case `index` sous le pointeur, après `turns` tours complets. */
export const targetAngle = (index: number, count: number, turns: number) =>
    turns * FULL_TURN + FULL_TURN - (index + 0.5) * (FULL_TURN / count);

/** Évite que la dernière case ait la même couleur que la première quand la palette boucle. */
export const sliceColor = (colors: string[], index: number, count: number) => {
    const wraps = index === count - 1 && index % colors.length === 0;
    return colors[(index + (wraps ? 1 : 0)) % colors.length];
};

export const labelFontSize = (label: string, count: number) => {
    const arc = (2 * Math.PI * WHEEL_LABEL_RADIUS) / count; // largeur dispo en travers de la case
    return Math.min(
        MAX_LABEL_FONT_SIZE,
        arc * LABEL_ARC_RATIO,
        LABEL_LENGTH / (label.length * CHAR_WIDTH_RATIO || 1),
    );
};

import { createContext } from "react";

/**
 * État réel du chat vocal de la salle : `null` s'il n'est pas configuré, `undefined` hors d'une salle
 * (pages de démonstration).
 */
export const VoiceOpenContext = createContext<boolean | null | undefined>(undefined);

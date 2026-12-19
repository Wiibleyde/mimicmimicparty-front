import { createContext, type ReactNode } from "react";

/** Caméra du joueur dont c'est le tour, placée par `PageLayout` entre l'en-tête et l'écran. */
export const CameraSlotContext = createContext<ReactNode>(null);

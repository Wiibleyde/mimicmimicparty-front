import { createContext, useContext } from "react";

/** Prévient le serveur d'un départ volontaire, sans quoi la place reste prise le temps d'une reconnexion. */
export const LeaveRoomContext = createContext<() => void>(() => {});

export const useLeaveRoom = () => useContext(LeaveRoomContext);

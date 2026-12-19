export const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:3000/ws";

export const AUDIENCE_WS_URL = `${WS_URL}/watch`;

export const ACCOUNT_WS_URL = `${WS_URL}/account`;

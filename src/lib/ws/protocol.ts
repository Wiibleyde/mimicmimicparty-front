/**
 * Protocole de messages WebSocket.
 *
 * Chaque message est un objet JSON `{ type, payload }`.
 * Ce fichier doit rester synchronisé avec `src/ws/protocol.ts` côté back.
 */

/** Messages envoyés par le client au serveur. */
export type ClientMessage =
  | { type: "ping"; payload: { ts: number } }
  | { type: "echo"; payload: { text: string } };

/** Messages envoyés par le serveur au client. */
export type ServerMessage =
  | { type: "welcome"; payload: { clientId: string } }
  | { type: "pong"; payload: { ts: number } }
  | { type: "echo"; payload: { text: string } }
  | { type: "error"; payload: { code: ErrorCode; message: string } };

export type ErrorCode = "INVALID_JSON" | "INVALID_MESSAGE";

const SERVER_MESSAGE_TYPES = new Set<string>(["welcome", "pong", "echo", "error"]);

/** Parse un message brut reçu du serveur. Retourne `null` s'il est invalide. */
export function parseServerMessage(raw: unknown): ServerMessage | null {
  if (typeof raw !== "string") return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (
      typeof data === "object" &&
      data !== null &&
      "type" in data &&
      typeof data.type === "string" &&
      SERVER_MESSAGE_TYPES.has(data.type)
    ) {
      return data as ServerMessage;
    }
  } catch {
    // Message ignoré.
  }
  return null;
}

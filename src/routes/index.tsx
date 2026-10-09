import { createFileRoute } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:3000/ws";

const STATUS_LABELS = {
    connecting: "Connexion…",
    open: "Connecté",
    reconnecting: "Reconnexion…",
} as const;

export const Route = createFileRoute("/")({
    component: HomePage,
});

function HomePage() {
    const [clientId, setClientId] = useState<string | null>(null);
    const [messages, setMessages] = useState<string[]>([]);
    const [text, setText] = useState("");

    const { status, latencyMs, send } = useWebSocket(WS_URL, {
        onMessage: (message) => {
            if (message.type === "welcome") setClientId(message.payload.clientId);
            if (message.type === "echo") setMessages((prev) => [...prev, message.payload.text]);
        },
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!text.trim()) return;
        if (send({ type: "echo", payload: { text } })) setText("");
    };

    return (
        <main>
            <h1>MimicMimicParty</h1>
            <p>
                WebSocket : {STATUS_LABELS[status]}
                {status === "open" && latencyMs !== null && ` (${latencyMs} ms)`}
                {clientId && ` - client ${clientId}`}
            </p>
            <form onSubmit={handleSubmit}>
                <input value={text} onChange={(event) => setText(event.target.value)} />
                <button type="submit" disabled={status !== "open"}>
                    Envoyer
                </button>
            </form>
            <ul>
                {messages.map((message, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: liste en ajout seul
                    <li key={index}>{message}</li>
                ))}
            </ul>
        </main>
    );
}

import { useState } from "react";
import type { ClientMessage, RoomSettings, VoiceChatMode, VoiceState } from "@/lib/ws/protocol";

export function useLobbyVoice(send: (message: ClientMessage) => boolean) {
    /** `null` tant que le serveur n'a pas annoncé de chat vocal. */
    const [announcedOpen, setAnnouncedOpen] = useState<boolean | null>(null);
    const [cameraPlayerId, setCameraPlayerId] = useState<string | null>(null);
    const [chatMode, setChatMode] = useState<VoiceChatMode>("between_rounds");

    return {
        configured: announcedOpen !== null,
        /** `null` s'il n'y a pas de chat vocal dans la salle : non configuré, ou désactivé par l'hôte. */
        open: chatMode === "off" ? null : announcedOpen,
        /** Joueur dont la caméra peut être montrée en ce moment. */
        cameraPlayerId: chatMode === "off" ? null : cameraPlayerId,
        chatMode,
        selectChatMode: (voiceChatMode: VoiceChatMode) => {
            if (send({ type: "update_settings", payload: { voiceChatMode } })) {
                setChatMode(voiceChatMode);
            }
        },
        applySettings: (settings: RoomSettings) => setChatMode(settings.voiceChatMode),
        applyState: (state: VoiceState) => {
            setAnnouncedOpen(state.open);
            setCameraPlayerId(state.cameraPlayerId);
        },
    };
}

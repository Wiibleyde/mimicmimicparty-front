import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { useToastManager } from "@/components/ui/toast";
import { useAccountSocket } from "@/hooks/realtime/use-account-socket";
import { useEnterLobby } from "@/hooks/room-entry/use-enter-lobby";
import { joinInvitedRoom } from "@/lib/invitations/join-invited-room";
import type { AccountServerMessage } from "@/lib/ws/protocol";

type Invitation = Extract<AccountServerMessage, { type: "invitation_received" }>["payload"];

const JOIN_ERROR_TOAST_MS = 4000;

export const useInvitationToasts = (pseudo: string) => {
    const { add: addToast, close: closeToast } = useToastManager();
    const enterLobby = useEnterLobby();
    const toastIds = useRef(new Map<string, string>());

    const { mutate: join } = useMutation({
        mutationFn: (roomCode: string) => joinInvitedRoom(roomCode, pseudo),
        onSuccess: ({ admission, color }) => enterLobby(admission, { pseudo, color }),
        onError: (error) =>
            addToast({
                title: "Impossible de rejoindre",
                description: error.message,
                timeout: JOIN_ERROR_TOAST_MS,
            }),
    });

    const showInvitation = ({ invitationId, roomCode, from, expiresAt }: Invitation) => {
        const toastId = addToast({
            title: `${from.pseudo} t'invite à jouer`,
            description: `Salle ${roomCode}`,
            timeout: Math.max(0, expiresAt - Date.now()),
            onClose: () => toastIds.current.delete(invitationId),
            actionProps: {
                children: "Rejoindre",
                onClick() {
                    closeToast(toastId);
                    join(roomCode);
                },
            },
        });
        toastIds.current.set(invitationId, toastId);
    };

    useAccountSocket((message) => {
        if (message.type === "invitation_received") showInvitation(message.payload);
        if (message.type === "invitation_expired") {
            const toastId = toastIds.current.get(message.payload.invitationId);
            if (toastId) closeToast(toastId);
        }
    });
};

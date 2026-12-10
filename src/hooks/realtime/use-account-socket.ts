import { useEffect, useRef } from "react";
import { openAccountSocketConnection } from "@/lib/ws/account-socket-connection";
import type { AccountServerMessage } from "@/lib/ws/protocol";
import { ACCOUNT_WS_URL } from "@/lib/ws/url";

export const useAccountSocket = (onMessage: (message: AccountServerMessage) => void) => {
    const onMessageRef = useRef(onMessage);

    useEffect(() => {
        onMessageRef.current = onMessage;
    });

    useEffect(() => {
        const connection = openAccountSocketConnection(ACCOUNT_WS_URL, (message) =>
            onMessageRef.current(message),
        );
        return connection.dispose;
    }, []);
};

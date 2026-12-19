import { useState } from "react";
import { useToastManager } from "@/components/ui/toast";
import {
    clearWatchSession,
    getWatchSession,
    storeWatchSession,
    type WatchSession,
} from "@/lib/public-vote/watch-session";
import WatchJoinForm from "./watch-join-form";
import WatchScreen from "./watch-screen";

const WatchPage = ({ roomCode }: { roomCode: string }) => {
    const [session, setSession] = useState(() => getWatchSession(roomCode));
    const { add: addToast } = useToastManager();

    const join = (joined: WatchSession) => {
        storeWatchSession(roomCode, joined);
        setSession(joined);
    };
    const leave = () => {
        clearWatchSession(roomCode);
        setSession(null);
        addToast({ title: "La salle est fermée ou ta place a expiré" });
    };

    if (!session) return <WatchJoinForm roomCode={roomCode} onJoined={join} />;
    return <WatchScreen roomCode={roomCode} session={session} onRefused={leave} />;
};

export default WatchPage;

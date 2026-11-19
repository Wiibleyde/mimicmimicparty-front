import GameStartedScreen from "@/components/custom/room-entry/game-started-screen";
import JoinCodeForm from "@/components/custom/room-entry/join-code-form";
import JoinInvitationForm from "@/components/custom/room-entry/join-invitation-form";
import RoomEntryLayout from "@/components/custom/room-entry/room-entry-layout";
import RoomFullScreen from "@/components/custom/room-entry/room-full-screen";
import { useHeadphonesTip } from "@/hooks/mic/use-headphones-tip";
import { useJoinRoomForm } from "@/hooks/room-entry/use-join-room-form";

type JoinRoomPageProps = {
    code: string | undefined;
};

const JoinRoomPage = ({ code }: JoinRoomPageProps) => {
    useHeadphonesTip();
    const form = useJoinRoomForm(code);

    if (form.screenError === "ROOM_FULL") return <RoomFullScreen />;
    if (form.screenError === "GAME_STARTED") return <GameStartedScreen />;

    return (
        <RoomEntryLayout>
            {form.isInvitation ? <JoinInvitationForm form={form} /> : <JoinCodeForm form={form} />}
        </RoomEntryLayout>
    );
};

export default JoinRoomPage;

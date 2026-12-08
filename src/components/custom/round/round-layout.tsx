import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import Score, { type ScorePlayer } from "@/components/custom/scoreboard/score";
import { Badge } from "@/components/ui/badge";
import VoiceChat from "./voice-chat";

type RoundLayoutProps = {
    roomCode: string;
    roundLabel?: string;
    players: ScorePlayer[];
    chatDescription: string;
    children: React.ReactNode;
};

const RoundLayout = ({
    roomCode,
    roundLabel,
    players,
    chatDescription,
    children,
}: RoundLayoutProps) => (
    <PageLayout
        headerButtons={[
            <Badge key="room-code" variant="neutral">
                Salle {roomCode}
            </Badge>,
            roundLabel && (
                <Badge key="round" variant="neutral">
                    {roundLabel}
                </Badge>
            ),
            <LeaveButton key="leave" />,
        ]}
        className="w-full flex flex-1 flex-col gap-4 lg:flex-row lg:gap-7"
    >
        <Score chatEnabled={false} players={players} />
        {children}
        <VoiceChat enabled={false} compact description={chatDescription} className="lg:hidden" />
    </PageLayout>
);

export default RoundLayout;

import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import Score, { type ScorePlayer } from "@/components/custom/scoreboard/score";
import { Badge } from "@/components/ui/badge";
import VoiceChat from "./voice-chat";
import WaitingForHostBadge from "./waiting-for-host-badge";

type RoundLayoutProps = {
    roomCode: string;
    roundLabel?: string;
    nextStep?: { label: string; secondsLeft: number } | null;
    waitingForHost?: boolean;
    players: ScorePlayer[];
    chatDescription: string;
    children: React.ReactNode;
};

const RoundLayout = ({
    roomCode,
    roundLabel,
    nextStep,
    waitingForHost = false,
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
            nextStep && (
                <Badge key="next" className="bg-chart-3">
                    {nextStep.label} dans {nextStep.secondsLeft} s
                </Badge>
            ),
            waitingForHost && <WaitingForHostBadge key="waiting" />,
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

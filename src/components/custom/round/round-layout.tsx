import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import Score, { type ScorePlayer } from "@/components/custom/scoreboard/score";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type RoundLayoutProps = {
    roundNumber: number;
    roundTotal: number;
    nextStep?: { label: string; secondsLeft: number } | null;
    waitingForHost?: boolean;
    players: ScorePlayer[];
    onSelectPlayer?: (playerId: string) => void;
    /** L'étape affiche déjà le classement : la colonne des scores ferait doublon. */
    hideScores?: boolean;
    children: React.ReactNode;
};

const RoundLayout = ({
    roundNumber,
    roundTotal,
    nextStep,
    waitingForHost = false,
    players,
    onSelectPlayer,
    hideScores = false,
    children,
}: RoundLayoutProps) => (
    <PageLayout
        headerButtons={[
            nextStep && (
                <Badge key="next" className="bg-chart-3 text-sm">
                    {nextStep.label} dans {nextStep.secondsLeft} s
                </Badge>
            ),
            waitingForHost && (
                <Badge key="waiting" variant="neutral" className="text-sm">
                    L'hôte passe à la suite
                </Badge>
            ),
            <Badge
                key="round"
                variant="neutral"
                className={cn("text-sm", (nextStep || waitingForHost) && "max-sm:hidden")}
            >
                Manche {roundNumber} / {roundTotal}
            </Badge>,
            <LeaveButton key="leave" />,
        ]}
        className="flex w-full flex-1 flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-6"
    >
        {!hideScores && <Score players={players} onSelectPlayer={onSelectPlayer} />}
        {children}
    </PageLayout>
);

export default RoundLayout;

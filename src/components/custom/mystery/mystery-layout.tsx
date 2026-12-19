import RoundLayout from "@/components/custom/round/round-layout";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Card, CardContent } from "@/components/ui/card";

type MysteryLayoutProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    headline: string;
    secondsLeft: number | null;
    children?: React.ReactNode;
};

const MysteryLayout = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    headline,
    secondsLeft,
    children,
}: MysteryLayoutProps) => (
    <RoundLayout
        roomCode={roomCode}
        roundLabel={`Manche ${roundNumber} / ${roundTotal}`}
        players={players}
        chatDescription="Chat coupé : pas d'indice pendant le Son mystère."
    >
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="flex h-full w-full flex-col items-center justify-center gap-4 px-4 lg:gap-5 lg:px-6">
                <p className="text-center font-mono text-xs font-bold uppercase text-muted-foreground lg:text-lg">
                    Son mystère
                </p>
                <p
                    role="status"
                    className="text-center font-grotesque text-3xl font-extrabold text-foreground"
                >
                    {headline}
                </p>
                {secondsLeft !== null && (
                    <p className="font-grotesque text-6xl leading-none font-extrabold text-foreground">
                        {secondsLeft} s
                    </p>
                )}
                {children}
            </CardContent>
        </Card>
    </RoundLayout>
);

export default MysteryLayout;

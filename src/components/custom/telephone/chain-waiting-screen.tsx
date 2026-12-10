import RoundLayout from "@/components/custom/round/round-layout";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Card, CardContent } from "@/components/ui/card";
import type { ChainStep } from "@/lib/telephone/chain-steps";
import ChainLinkList from "./chain-link-list";

type ChainWaitingScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    headline: string;
    hint: string | null;
    secondsLeft: number | null;
    steps: ChainStep[];
};

const ChainWaitingScreen = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    headline,
    hint,
    secondsLeft,
    steps,
}: ChainWaitingScreenProps) => (
    <RoundLayout
        roomCode={roomCode}
        roundLabel={`Manche ${roundNumber} / ${roundTotal}`}
        players={players}
        chatDescription="Chat coupé : un seul joueur joue à la fois."
    >
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="flex h-full w-full flex-col items-center justify-center gap-4 px-4 lg:gap-5 lg:px-6">
                <p className="text-center font-mono text-xs font-bold uppercase text-muted-foreground lg:text-lg">
                    Téléphone arabe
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
                {hint && <p className="text-center font-bold text-muted-foreground">{hint}</p>}
                <div className="w-full max-w-md">
                    <ChainLinkList steps={steps} />
                </div>
            </CardContent>
        </Card>
    </RoundLayout>
);

export default ChainWaitingScreen;

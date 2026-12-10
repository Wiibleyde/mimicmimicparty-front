import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Card, CardContent } from "@/components/ui/card";
import RoundLayout from "./round-layout";

type RoundIntermissionScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    secondsLeft: number | null;
    message?: string;
    highlight?: string | null;
    children?: React.ReactNode;
};

const RoundIntermissionScreen = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    secondsLeft,
    message,
    highlight,
    children,
}: RoundIntermissionScreenProps) => {
    return (
        <RoundLayout
            roomCode={roomCode}
            players={players}
            chatDescription="Chat coupé entre les manches."
        >
            <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
                <CardContent className="w-full h-full flex flex-col items-center justify-center gap-3.5 px-4 lg:gap-5 lg:px-6">
                    <p className="text-muted-foreground font-mono uppercase text-xs lg:text-lg font-bold text-center">
                        Manche {roundNumber} / {roundTotal}
                    </p>
                    <p className="font-grotesque text-[80px] leading-none font-extrabold tracking-[-0.02em] text-foreground">
                        {secondsLeft ?? "🏁"}
                    </p>
                    <p className="text-center text-base font-bold text-muted-foreground">
                        {message ??
                            (secondsLeft === null
                                ? "Partie terminée. En attente de l'hôte pour continuer."
                                : "Prochaine étape dans un instant…")}
                    </p>
                    {highlight && (
                        <p className="text-center text-lg font-bold text-foreground">{highlight}</p>
                    )}
                    {children}
                </CardContent>
            </Card>
        </RoundLayout>
    );
};

export default RoundIntermissionScreen;

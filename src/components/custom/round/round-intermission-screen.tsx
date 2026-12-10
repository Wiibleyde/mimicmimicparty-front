import { useState } from "react";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import RoundLayout from "./round-layout";

type RoundIntermissionScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    secondsLeft: number | null;
    message?: string;
    hostControls?: { onNext: () => boolean } | null;
    highlight?: string | null;
    children?: React.ReactNode;
};

const WAITING_FOR_HOST = "En attente de l'hôte pour continuer.";

const waitingMessage = (
    secondsLeft: number | null,
    hostControls: { onNext: () => boolean } | null | undefined,
) => {
    if (secondsLeft !== null) return "Prochaine étape dans un instant…";
    return hostControls ? null : WAITING_FOR_HOST;
};

const RoundIntermissionScreen = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    secondsLeft,
    message,
    hostControls = null,
    highlight,
    children,
}: RoundIntermissionScreenProps) => {
    const [advancing, setAdvancing] = useState(false);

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
                    {secondsLeft !== null && (
                        <p className="font-grotesque text-[80px] leading-none font-extrabold tracking-[-0.02em] text-foreground">
                            {secondsLeft}
                        </p>
                    )}
                    <p className="text-center text-base font-bold text-muted-foreground">
                        {message ?? waitingMessage(secondsLeft, hostControls)}
                    </p>
                    {highlight && (
                        <p className="text-center text-lg font-bold text-foreground">{highlight}</p>
                    )}
                    {hostControls && (
                        <Button
                            disabled={advancing}
                            onClick={() => {
                                if (hostControls.onNext()) setAdvancing(true);
                            }}
                        >
                            Suivant
                        </Button>
                    )}
                    {children}
                </CardContent>
            </Card>
        </RoundLayout>
    );
};

export default RoundIntermissionScreen;

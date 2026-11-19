import { Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import Score, { type ScorePlayer } from "@/components/custom/score";
import VoiceChat from "@/components/custom/voicechat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type RoundIntermissionScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    secondsLeft: number | null;
    message?: string;
};

const RoundIntermissionScreen = ({
    roomCode,
    roundNumber,
    roundTotal,
    players,
    secondsLeft,
    message,
}: RoundIntermissionScreenProps) => {
    return (
        <PageLayout
            headerButtons={[
                <Badge key="room-code" variant="neutral">
                    Salle {roomCode}
                </Badge>,
                <Button
                    key="leave"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Quitter
                </Button>,
            ]}
            className="w-full flex flex-1 flex-col gap-4 lg:flex-row lg:gap-7"
        >
            <Score chatEnabled={false} players={players} />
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
                </CardContent>
            </Card>
            <VoiceChat
                enabled={false}
                compact
                description="Chat coupé entre les manches."
                className="lg:hidden"
            />
        </PageLayout>
    );
};

export default RoundIntermissionScreen;

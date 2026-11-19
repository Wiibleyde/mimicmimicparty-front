import { type PlayerColorId, playerColorClassName } from "@/components/custom/color-picker";
import Waveform from "@/components/custom/round/waveform";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const LIVE_WAVEFORM_HEIGHT = 76;
const MIN_BAR_HEIGHT = 5;

interface SpectatorScreenProps {
    playerName: string;
    playerColor: PlayerColorId;
    sabotage?: string;
    levels: number[];
    progress: number;
}

const SpectatorScreen = ({
    playerName,
    playerColor,
    sabotage,
    levels,
    progress,
}: SpectatorScreenProps) => {
    const bars = levels.map((level) => Math.max(MIN_BAR_HEIGHT, level * LIVE_WAVEFORM_HEIGHT));

    return (
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none">
            <CardContent className="flex h-full w-full flex-col items-center justify-center gap-3.5 px-4 lg:gap-5 lg:px-10">
                <div
                    className={cn(
                        "flex size-27.5 shrink-0 items-center justify-center rounded-full border-2 border-border lg:size-32 lg:shadow-shadow",
                        playerColorClassName(playerColor),
                    )}
                    aria-hidden
                >
                    <span className="font-grotesque text-[80px] leading-none font-extrabold tracking-[-0.02em] text-foreground">
                        {playerName.charAt(0).toUpperCase()}
                    </span>
                </div>
                <h1 className="text-center font-grotesque text-5xl leading-[1.1] font-bold tracking-[-0.01em] break-words text-foreground lg:text-[80px] lg:leading-none lg:font-extrabold lg:tracking-[-0.02em]">
                    {playerName} se lance…
                </h1>
                {sabotage && <Badge className="bg-chart-4">Sabotage actif : {sabotage}</Badge>}
                <Waveform
                    bars={bars}
                    progress={progress}
                    playedClassName="bg-chart-3"
                    className="h-16.5 lg:h-19 lg:max-w-131"
                    maxBarHeight={LIVE_WAVEFORM_HEIGHT}
                    label="Prise en cours"
                />
                <p className="text-center text-base font-medium text-muted-foreground">
                    {sabotage
                        ? "Tu l'entends en direct, avec son sabotage."
                        : "Tu l'entends en direct."}
                    <span className="max-lg:hidden">
                        {" "}
                        Ton micro est coupé jusqu'à la fin de sa prise.
                    </span>
                </p>
            </CardContent>
        </Card>
    );
};

export default SpectatorScreen;

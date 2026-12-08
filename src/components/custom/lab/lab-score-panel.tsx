import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LabScore } from "@/lib/lab/trial";

const formatSubScore = (score: number | null) =>
    score === null ? "Ne compte pas pour ce son" : `${score} / 100`;

const formatNumber = (value: number | null, unit: string) =>
    value === null ? "-" : `${value} ${unit}`;

const LabScorePanel = ({ score }: { score: LabScore }) => {
    const { take, pitch, rhythm } = score;

    return (
        <Card size="sm" className="w-full bg-white">
            <CardHeader>
                <CardTitle>Score</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <p className="flex items-baseline gap-1.5 font-grotesque">
                    <span className="text-6xl font-extrabold" data-testid="lab-total">
                        {take.total}
                    </span>
                    <span className="text-muted-foreground">/ 100</span>
                </p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="font-heading">Mélodie</dt>
                    <dd data-testid="lab-pitch">{formatSubScore(take.pitch)}</dd>
                    <dt className="text-muted-foreground">Transposition</dt>
                    <dd>{formatNumber(pitch?.shiftSemitones ?? null, "demi-tons")}</dd>
                    <dt className="text-muted-foreground">Erreur moyenne</dt>
                    <dd>{formatNumber(pitch?.meanErrorSemitones ?? null, "demi-tons")}</dd>
                    <dt className="font-heading">Rythme</dt>
                    <dd data-testid="lab-rhythm">{formatSubScore(take.rhythm)}</dd>
                    <dt className="text-muted-foreground">Décalage global</dt>
                    <dd>{formatNumber(rhythm?.shiftMs ?? null, "ms")}</dd>
                    <dt className="text-muted-foreground">Avance / retard moyen</dt>
                    <dd>{formatNumber(rhythm?.meanOffsetMs ?? null, "ms")}</dd>
                    <dt className="text-muted-foreground">Attaques</dt>
                    <dd>
                        {rhythm
                            ? `${rhythm.matched} appariées, ${rhythm.missed} manquées, ${rhythm.extra} en trop`
                            : "-"}
                    </dd>
                </dl>
            </CardContent>
        </Card>
    );
};

export default LabScorePanel;

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_LAB_PARAMS, type LabParams } from "@/lib/lab/trial";

type ParamSpec = {
    key: keyof LabParams;
    label: string;
    hint: string;
    min: number;
    max: number;
    step: number;
    format: (value: number) => string;
};

const PARAMS: ParamSpec[] = [
    {
        key: "maxErrorSemitones",
        label: "Pente du score de mélodie",
        hint: "Erreur moyenne (après transposition) qui donne 0. Plus bas : plus sévère.",
        min: 0.5,
        max: 6,
        step: 0.25,
        format: (value) => `${value} demi-tons`,
    },
    {
        key: "toleranceMs",
        label: "Tolérance du rythme",
        hint: "Écart maximal entre deux attaques appariées.",
        min: 20,
        max: 300,
        step: 10,
        format: (value) => `${value} ms`,
    },
    {
        key: "yinThreshold",
        label: "Seuil de clarté",
        hint: "Plus haut : des trames plus bruitées comptent comme voisées. Ne s'applique qu'à l'imitation, la référence reste calculée par le back à 0,1.",
        min: 0.05,
        max: 0.5,
        step: 0.01,
        format: (value) => value.toFixed(2),
    },
];

type LabParamsPanelProps = {
    params: LabParams;
    onChange: (params: LabParams) => void;
    yinThresholdDisabled: boolean;
};

const LabParamsPanel = ({ params, onChange, yinThresholdDisabled }: LabParamsPanelProps) => {
    const idPrefix = useId();

    return (
        <Card size="sm" className="w-full bg-white">
            <CardHeader>
                <CardTitle>Réglages du scoring</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {PARAMS.map((spec) => {
                    const id = `${idPrefix}-${spec.key}`;
                    const disabled = spec.key === "yinThreshold" && yinThresholdDisabled;
                    return (
                        <div key={spec.key} className="flex flex-col gap-1">
                            <div className="flex justify-between text-sm font-heading">
                                <label htmlFor={id}>{spec.label}</label>
                                <output htmlFor={id}>{spec.format(params[spec.key])}</output>
                            </div>
                            <input
                                id={id}
                                type="range"
                                min={spec.min}
                                max={spec.max}
                                step={spec.step}
                                value={params[spec.key]}
                                aria-valuetext={spec.format(params[spec.key])}
                                aria-describedby={`${id}-hint`}
                                disabled={disabled}
                                onChange={(event) =>
                                    onChange({ ...params, [spec.key]: Number(event.target.value) })
                                }
                                className="accent-main disabled:opacity-50"
                            />
                            <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                                {disabled
                                    ? "Essai importé : l'audio n'est pas disponible, les features de l'imitation sont figées."
                                    : spec.hint}
                            </p>
                        </div>
                    );
                })}
                <Button
                    variant="neutral"
                    size="sm"
                    className="self-start"
                    onClick={() => onChange(DEFAULT_LAB_PARAMS)}
                >
                    Valeurs du jeu
                </Button>
            </CardContent>
        </Card>
    );
};

export default LabParamsPanel;

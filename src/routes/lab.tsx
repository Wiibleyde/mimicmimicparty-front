import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type ChangeEvent, type FormEvent, useEffect, useId, useMemo, useState } from "react";
import FormErrorBanner from "@/components/custom/form-error-banner";
import LabParamsPanel from "@/components/custom/lab-params-panel";
import LabPitchChart from "@/components/custom/lab-pitch-chart";
import LabScorePanel from "@/components/custom/lab-score-panel";
import PageLayout from "@/components/custom/pagelayout";
import TakeScreen from "@/components/custom/take-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { useTakeRecording } from "@/hooks/use-take-recording";
import { fetchReferenceFeatures, LabApiError, type LabSound, listLabSounds } from "@/lib/api/lab";
import { apiUrl } from "@/lib/api/url";
import { extractImitationFeatures } from "@/lib/imitation-features";
import {
    DEFAULT_LAB_PARAMS,
    type LabParams,
    type LabTrial,
    labTrial,
    parseLabTrial,
    scoreLabTrial,
} from "@/lib/lab-trial";
import type { MicCapture } from "@/lib/mic-capture";
import { errorReporter } from "@/lib/sentry";
import type { SoundFeatures } from "@/lib/ws/protocol";

export const Route = createFileRoute("/lab")({
    component: LabPage,
});

const ADMIN_KEY_STORAGE = "lab-admin-key";
const WAVEFORM_BAR_COUNT = 40;
const ANALYSIS_DELAY_MS = 150;

const storedAdminKey = () => {
    try {
        return sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? "";
    } catch {
        return "";
    }
};

const storeAdminKey = (key: string) => {
    try {
        if (key) sessionStorage.setItem(ADMIN_KEY_STORAGE, key);
        else sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch {
        // Stockage indisponible : la clé reste en mémoire jusqu'au rechargement.
    }
};

function apiErrorMessage(error: unknown): string {
    if (!(error instanceof LabApiError)) return "Une erreur inattendue est survenue.";
    if (error.code === "UNAUTHORIZED") return "Clé admin refusée.";
    if (error.code === "NOT_FOUND") return "ADMIN_API_KEY n'est pas configurée sur le back.";
    return error.message;
}

function downloadJson(trial: LabTrial) {
    const url = URL.createObjectURL(
        new Blob([`${JSON.stringify(trial, null, 2)}\n`], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `essai-${trial.sound.name}-${trial.recordedAt.replaceAll(":", "-")}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

type LabRecorderProps = {
    maxSeconds: number;
    onCapture: (capture: MicCapture) => void;
};

const LabRecorder = ({ maxSeconds, onCapture }: LabRecorderProps) => {
    const { status, elapsedSeconds, capture, waveform, errorMessage, starting, onStart, onStop } =
        useTakeRecording(maxSeconds, WAVEFORM_BAR_COUNT);
    const pcm = capture?.pcm ?? null;

    useEffect(() => {
        if (pcm) onCapture(pcm);
    }, [pcm, onCapture]);

    return (
        <TakeScreen
            status={status}
            elapsedSeconds={elapsedSeconds}
            maxSeconds={maxSeconds}
            levels={waveform}
            errorMessage={errorMessage}
            starting={starting}
            onStart={onStart}
            onStop={onStop}
        />
    );
};

function AdminKeyForm({ onSubmit }: { onSubmit: (key: string) => void }) {
    const inputId = useId();
    const [value, setValue] = useState("");
    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (value.trim()) onSubmit(value.trim());
    };
    return (
        <Card className="w-full max-w-md bg-white">
            <CardHeader>
                <CardTitle>Clé admin</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <Label htmlFor={inputId}>
                        Valeur de ADMIN_API_KEY du back (catalogue et features de référence)
                    </Label>
                    <Input
                        id={inputId}
                        type="password"
                        autoComplete="off"
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    />
                    <Button type="submit" disabled={!value.trim()}>
                        Ouvrir le lab
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function LabPage() {
    const [adminKey, setAdminKey] = useState(storedAdminKey);
    const saveAdminKey = (key: string) => {
        storeAdminKey(key);
        setAdminKey(key);
    };

    return (
        <PageLayout
            headerButtons={[
                <Badge key="lab" variant="neutral">
                    Lab scoring
                </Badge>,
                ...(adminKey
                    ? [
                          <Button
                              key="logout"
                              variant="neutral"
                              size="sm"
                              onClick={() => saveAdminKey("")}
                          >
                              Oublier la clé
                          </Button>,
                      ]
                    : []),
                <Button
                    key="home"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Accueil
                </Button>,
            ]}
            className="flex w-full max-w-6xl flex-1 flex-col items-center gap-6"
        >
            {adminKey ? <Lab adminKey={adminKey} /> : <AdminKeyForm onSubmit={saveAdminKey} />}
        </PageLayout>
    );
}

function Lab({ adminKey }: { adminKey: string }) {
    const selectId = useId();
    const [soundId, setSoundId] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [params, setParams] = useState<LabParams>(DEFAULT_LAB_PARAMS);
    const [pcm, setPcm] = useState<MicCapture | null>(null);
    const [imitation, setImitation] = useState<{
        features: SoundFeatures;
        yinThreshold: number;
    } | null>(null);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [imported, setImported] = useState<LabTrial | null>(null);
    const [importError, setImportError] = useState<string | null>(null);

    const soundsQuery = useQuery({
        queryKey: ["lab-sounds", adminKey],
        queryFn: () => listLabSounds(adminKey),
        retry: false,
    });
    const sounds = soundsQuery.data ?? [];
    const sound: LabSound | null = sounds.find((candidate) => candidate.id === soundId) ?? null;

    const referenceQuery = useQuery({
        queryKey: ["lab-features", adminKey, soundId],
        queryFn: () => fetchReferenceFeatures(adminKey, soundId ?? ""),
        enabled: soundId !== null,
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });

    const player = useAudioPlayer(sound ? apiUrl(sound.playbackUrl) : null);

    const { yinThreshold } = params;
    useEffect(() => {
        if (!pcm) return;
        let cancelled = false;
        // Un curseur déclenche un changement par cran : seule la dernière valeur est analysée.
        const timeoutId = setTimeout(() => {
            setAnalysisError(null);
            extractImitationFeatures(pcm, { yinThreshold })
                .then((features) => {
                    if (cancelled) return;
                    setImitation(features && { features, yinThreshold });
                    if (!features) setAnalysisError("Aucun son capté pendant la prise.");
                })
                .catch((error: unknown) => {
                    if (cancelled) return;
                    errorReporter.capture(error);
                    setAnalysisError("L'analyse de la prise a échoué.");
                });
        }, ANALYSIS_DELAY_MS);
        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [pcm, yinThreshold]);

    const reference = imported?.reference ?? referenceQuery.data ?? null;
    const trialImitation = imported?.imitation ?? imitation?.features ?? null;
    const imitationYinThreshold = imported?.params.yinThreshold ?? imitation?.yinThreshold;
    const score = useMemo(
        () =>
            reference && trialImitation ? scoreLabTrial(reference, trialImitation, params) : null,
        [reference, trialImitation, params],
    );

    const resetTrial = () => {
        player.stop();
        setPcm(null);
        setImitation(null);
        setAnalysisError(null);
        setImported(null);
        setAttempt((value) => value + 1);
    };

    const selectSound = (event: ChangeEvent<HTMLSelectElement>) => {
        setSoundId(event.target.value || null);
        resetTrial();
    };

    const exportTrial = () => {
        if (!reference || !trialImitation || imitationYinThreshold === undefined) return;
        const trialSound = imported?.sound ?? (sound && { id: sound.id, name: sound.name });
        if (!trialSound) return;
        const exported = { ...params, yinThreshold: imitationYinThreshold };
        downloadJson(labTrial(trialSound, reference, trialImitation, exported, new Date()));
    };

    const updateParams = (next: LabParams) =>
        setParams(imported ? { ...next, yinThreshold: imported.params.yinThreshold } : next);

    const importTrial = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        try {
            const trial = parseLabTrial(await file.text());
            resetTrial();
            setImported(trial);
            setParams(trial.params);
            setSoundId(
                sounds.some((candidate) => candidate.id === trial.sound.id) ? trial.sound.id : null,
            );
            setImportError(null);
        } catch (error) {
            setImportError(error instanceof Error ? error.message : "Fichier illisible.");
        }
    };

    if (soundsQuery.isLoadingError) {
        return (
            <FormErrorBanner
                title="Catalogue indisponible"
                description={apiErrorMessage(soundsQuery.error)}
            />
        );
    }

    return (
        <>
            <div className="grid w-full gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-4">
                    <Card size="sm" className="w-full bg-white">
                        <CardHeader>
                            <CardTitle>Son de référence</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            <Label htmlFor={selectId}>Son à imiter</Label>
                            <select
                                id={selectId}
                                value={soundId ?? ""}
                                onChange={selectSound}
                                disabled={soundsQuery.isPending}
                                className="h-10 rounded-base border-2 border-border bg-secondary-background px-3 text-sm"
                            >
                                <option value="">
                                    {soundsQuery.isPending ? "Chargement…" : "Choisir un son"}
                                </option>
                                {sounds.map((candidate) => (
                                    <option key={candidate.id} value={candidate.id}>
                                        {candidate.name} ({(candidate.durationMs / 1000).toFixed(1)}{" "}
                                        s{candidate.active ? "" : ", inactif"})
                                    </option>
                                ))}
                            </select>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant="neutral"
                                    size="sm"
                                    disabled={!sound}
                                    onClick={player.toggle}
                                >
                                    {player.isPlaying ? "Pause" : "Écouter le son"}
                                </Button>
                                <Button variant="neutral" size="sm" onClick={resetTrial}>
                                    Nouvel essai
                                </Button>
                                <Button
                                    variant="neutral"
                                    size="sm"
                                    disabled={!score}
                                    onClick={exportTrial}
                                >
                                    Exporter l'essai (JSON)
                                </Button>
                                <Button
                                    variant="neutral"
                                    size="sm"
                                    nativeButton={false}
                                    render={
                                        // biome-ignore lint/a11y/noLabelWithoutControl: le contrôle est l'input fichier caché ci-dessous.
                                        <label />
                                    }
                                >
                                    Importer un essai
                                    <input
                                        type="file"
                                        accept="application/json,.json"
                                        className="sr-only"
                                        onChange={importTrial}
                                    />
                                </Button>
                            </div>
                            {referenceQuery.isError && (
                                <p role="alert" className="text-sm text-red-600">
                                    {apiErrorMessage(referenceQuery.error)}
                                </p>
                            )}
                            {importError && (
                                <p role="alert" className="text-sm text-red-600">
                                    {importError}
                                </p>
                            )}
                            {imported && (
                                <p className="text-sm text-muted-foreground">
                                    Essai importé : {imported.sound.name}, enregistré le{" "}
                                    {new Date(imported.recordedAt).toLocaleString("fr-FR")}.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                    {sound && !imported && (
                        <LabRecorder
                            key={`${sound.id}-${attempt}`}
                            maxSeconds={Math.ceil(sound.durationMs / 1000)}
                            onCapture={setPcm}
                        />
                    )}
                    {analysisError && (
                        <p role="alert" className="text-sm text-red-600">
                            {analysisError}
                        </p>
                    )}
                </div>
                <div className="flex flex-col gap-4">
                    {score && <LabScorePanel score={score} />}
                    <LabParamsPanel
                        params={params}
                        onChange={updateParams}
                        yinThresholdDisabled={imported !== null}
                    />
                </div>
            </div>
            {reference && (
                <LabPitchChart
                    reference={reference}
                    imitation={trialImitation}
                    shiftMs={score?.rhythm?.shiftMs ?? null}
                    shiftSemitones={score?.pitch?.shiftSemitones ?? null}
                />
            )}
        </>
    );
}

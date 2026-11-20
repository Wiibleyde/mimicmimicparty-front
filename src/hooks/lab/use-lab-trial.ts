import { useMemo, useState } from "react";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { apiUrl } from "@/lib/api/url";
import { downloadTrial } from "@/lib/lab/download-trial";
import {
    DEFAULT_LAB_PARAMS,
    type LabParams,
    type LabTrial,
    labTrial,
    parseLabTrial,
    scoreLabTrial,
} from "@/lib/lab/trial";
import { useImitationAnalysis } from "./use-imitation-analysis";
import { useLabSounds } from "./use-lab-sounds";

/** État d'un essai du lab : son choisi, prise, essai importé, réglages, score et export. */
export function useLabTrial(adminKey: string) {
    const [soundId, setSoundId] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [params, setParams] = useState<LabParams>(DEFAULT_LAB_PARAMS);
    const [imported, setImported] = useState<LabTrial | null>(null);
    const [importError, setImportError] = useState<string | null>(null);

    const catalog = useLabSounds(adminKey, soundId);
    const { sounds, sound } = catalog;
    const player = useAudioPlayer(sound ? apiUrl(sound.playbackUrl) : null);
    const analysis = useImitationAnalysis(params.yinThreshold);

    const reference = imported?.reference ?? catalog.reference;
    const trialImitation = imported?.imitation ?? analysis.imitation?.features ?? null;
    const imitationYinThreshold = imported?.params.yinThreshold ?? analysis.imitation?.yinThreshold;
    const score = useMemo(
        () =>
            reference && trialImitation ? scoreLabTrial(reference, trialImitation, params) : null,
        [reference, trialImitation, params],
    );

    const resetTrial = () => {
        player.stop();
        analysis.reset();
        setImported(null);
        setAttempt((value) => value + 1);
    };

    const selectSound = (id: string | null) => {
        setSoundId(id);
        resetTrial();
    };

    const exportTrial = () => {
        if (!reference || !trialImitation || imitationYinThreshold === undefined) return;
        const trialSound = imported?.sound ?? (sound && { id: sound.id, name: sound.name });
        if (!trialSound) return;
        const exported = { ...params, yinThreshold: imitationYinThreshold };
        downloadTrial(labTrial(trialSound, reference, trialImitation, exported, new Date()));
    };

    const updateParams = (next: LabParams) =>
        setParams(imported ? { ...next, yinThreshold: imported.params.yinThreshold } : next);

    const importTrial = async (file: File) => {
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

    return {
        catalog,
        soundId,
        attempt,
        params,
        imported,
        importError,
        player,
        analysisError: analysis.analysisError,
        setCapture: analysis.setCapture,
        reference,
        trialImitation,
        score,
        resetTrial,
        selectSound,
        exportTrial,
        updateParams,
        importTrial,
    };
}

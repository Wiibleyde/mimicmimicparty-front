import FormErrorBanner from "@/components/custom/form-error-banner";
import LabParamsPanel from "@/components/custom/lab/lab-params-panel";
import LabPitchChart from "@/components/custom/lab/lab-pitch-chart";
import LabRecorder from "@/components/custom/lab/lab-recorder";
import LabScorePanel from "@/components/custom/lab/lab-score-panel";
import ReferenceSoundPanel from "@/components/custom/lab/reference-sound-panel";
import { useLabTrial } from "@/hooks/lab/use-lab-trial";
import { apiErrorMessage } from "@/lib/lab/api-error-message";

type LabWorkspaceProps = {
    adminKey: string;
};

const LabWorkspace = ({ adminKey }: LabWorkspaceProps) => {
    const trial = useLabTrial(adminKey);
    const { catalog, imported, score, reference } = trial;
    const { sound } = catalog;

    if (catalog.catalogFailed) {
        return (
            <FormErrorBanner
                title="Catalogue indisponible"
                description={apiErrorMessage(catalog.catalogError)}
            />
        );
    }

    return (
        <>
            <div className="grid w-full gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-4">
                    <ReferenceSoundPanel
                        sounds={catalog.sounds}
                        soundId={trial.soundId}
                        catalogPending={catalog.catalogPending}
                        canPlay={sound !== null}
                        isPlaying={trial.player.isPlaying}
                        canExport={score !== null}
                        referenceError={
                            catalog.referenceFailed ? apiErrorMessage(catalog.referenceError) : null
                        }
                        importError={trial.importError}
                        imported={imported}
                        onSelectSound={trial.selectSound}
                        onTogglePlayback={trial.player.toggle}
                        onNewTrial={trial.resetTrial}
                        onExport={trial.exportTrial}
                        onImport={trial.importTrial}
                    />
                    {sound && !imported && (
                        <LabRecorder
                            key={`${sound.id}-${trial.attempt}`}
                            maxSeconds={Math.ceil(sound.durationMs / 1000)}
                            onCapture={trial.setCapture}
                        />
                    )}
                    {trial.analysisError && (
                        <p role="alert" className="text-sm text-red-600">
                            {trial.analysisError}
                        </p>
                    )}
                </div>
                <div className="flex flex-col gap-4">
                    {score && <LabScorePanel score={score} />}
                    <LabParamsPanel
                        params={trial.params}
                        onChange={trial.updateParams}
                        yinThresholdDisabled={imported !== null}
                    />
                </div>
            </div>
            {reference && (
                <LabPitchChart
                    reference={reference}
                    imitation={trial.trialImitation}
                    shiftMs={score?.rhythm?.shiftMs ?? null}
                    shiftSemitones={score?.pitch?.shiftSemitones ?? null}
                />
            )}
        </>
    );
};

export default LabWorkspace;

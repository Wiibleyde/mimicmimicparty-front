import ImportTrialButton from "@/components/custom/lab/import-trial-button";
import SoundSelect from "@/components/custom/lab/sound-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LabSound } from "@/lib/api/lab";
import type { LabTrial } from "@/lib/lab/trial";

type ReferenceSoundPanelProps = {
    sounds: LabSound[];
    soundId: string | null;
    catalogPending: boolean;
    canPlay: boolean;
    isPlaying: boolean;
    canExport: boolean;
    referenceError: string | null;
    importError: string | null;
    imported: LabTrial | null;
    onSelectSound: (soundId: string | null) => void;
    onTogglePlayback: () => void;
    onNewTrial: () => void;
    onExport: () => void;
    onImport: (file: File) => void;
};

const ReferenceSoundPanel = ({
    sounds,
    soundId,
    catalogPending,
    canPlay,
    isPlaying,
    canExport,
    referenceError,
    importError,
    imported,
    onSelectSound,
    onTogglePlayback,
    onNewTrial,
    onExport,
    onImport,
}: ReferenceSoundPanelProps) => (
    <Card size="sm" className="w-full bg-white">
        <CardHeader>
            <CardTitle>Son de référence</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
            <SoundSelect
                sounds={sounds}
                soundId={soundId}
                pending={catalogPending}
                onSelect={onSelectSound}
            />
            <div className="flex flex-wrap gap-2">
                <Button variant="neutral" size="sm" disabled={!canPlay} onClick={onTogglePlayback}>
                    {isPlaying ? "Pause" : "Écouter le son"}
                </Button>
                <Button variant="neutral" size="sm" onClick={onNewTrial}>
                    Nouvel essai
                </Button>
                <Button variant="neutral" size="sm" disabled={!canExport} onClick={onExport}>
                    Exporter l'essai (JSON)
                </Button>
                <ImportTrialButton onImport={onImport} />
            </div>
            {referenceError && (
                <p role="alert" className="text-sm text-red-600">
                    {referenceError}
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
);

export default ReferenceSoundPanel;

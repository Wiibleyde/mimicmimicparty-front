import type { LabTrial } from "./trial";

const JSON_INDENT = 2;

export const trialFileName = ({ sound, recordedAt }: LabTrial) =>
    `essai-${sound.name}-${recordedAt.replaceAll(":", "-")}.json`;

export function downloadTrial(trial: LabTrial) {
    const url = URL.createObjectURL(
        new Blob([`${JSON.stringify(trial, null, JSON_INDENT)}\n`], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = trialFileName(trial);
    link.click();
    URL.revokeObjectURL(url);
}

import { type ChangeEvent, useId } from "react";
import { Label } from "@/components/ui/label";
import type { LabSound } from "@/lib/api/lab";

type SoundSelectProps = {
    sounds: LabSound[];
    soundId: string | null;
    pending: boolean;
    onSelect: (soundId: string | null) => void;
};

const SoundSelect = ({ sounds, soundId, pending, onSelect }: SoundSelectProps) => {
    const selectId = useId();
    const handleChange = (event: ChangeEvent<HTMLSelectElement>) =>
        onSelect(event.target.value || null);

    return (
        <>
            <Label htmlFor={selectId}>Son à imiter</Label>
            <select
                id={selectId}
                value={soundId ?? ""}
                onChange={handleChange}
                disabled={pending}
                className="h-10 rounded-base border-2 border-border bg-secondary-background px-3 text-sm"
            >
                <option value="">{pending ? "Chargement…" : "Choisir un son"}</option>
                {sounds.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                        {candidate.name} ({(candidate.durationMs / 1000).toFixed(1)} s
                        {candidate.active ? "" : ", inactif"})
                    </option>
                ))}
            </select>
        </>
    );
};

export default SoundSelect;

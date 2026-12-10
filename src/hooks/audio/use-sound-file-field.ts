import { useState } from "react";
import { soundFileError } from "@/lib/audio/sound-file";

export function useSoundFileField(onChosen: (file: File) => void) {
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);

    const choose = (chosen: File) => {
        const rejection = soundFileError(chosen);
        setError(rejection);
        if (rejection) {
            setFile(null);
            return;
        }
        setFile(chosen);
        onChosen(chosen);
    };

    const reset = () => {
        setFile(null);
        setError(null);
    };

    return { file, error, choose, reset };
}

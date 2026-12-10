import { useEffect, useState } from "react";
import { fetchSubmissionAudio } from "@/lib/api/admin-submissions";

type SubmissionAudio = { url: string | null; error: string | null };

export function useSubmissionAudio(audioUrl: string): SubmissionAudio {
    const [audio, setAudio] = useState<SubmissionAudio>({ url: null, error: null });

    useEffect(() => {
        let objectUrl: string | null = null;
        let cancelled = false;
        setAudio({ url: null, error: null });
        fetchSubmissionAudio(audioUrl)
            .then((blob) => {
                if (cancelled) return;
                objectUrl = URL.createObjectURL(blob);
                setAudio({ url: objectUrl, error: null });
            })
            .catch((error: Error) => {
                if (!cancelled) setAudio({ url: null, error: error.message });
            });
        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [audioUrl]);

    return audio;
}

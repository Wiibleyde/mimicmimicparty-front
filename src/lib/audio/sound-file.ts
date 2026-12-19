import { SUBMISSION_NAME_MAX_LENGTH } from "@/lib/submissions/submission-limits";

const MAX_SOUND_BYTES = 5 * 1024 * 1024;
const FORMAT_ERROR = "Formats acceptés : MP3, WAV, OGG, FLAC";
const SIZE_ERROR = "Le fichier dépasse 5 Mio";

export const SOUND_FILE_ACCEPT =
    "audio/mpeg,audio/wav,audio/x-wav,audio/ogg,audio/flac,.mp3,.wav,.ogg,.flac";

const AUDIO_EXTENSION = /\.(mp3|wav|ogg|flac)$/i;

export function soundFileError(file: File): string | null {
    if (!AUDIO_EXTENSION.test(file.name)) return FORMAT_ERROR;
    if (file.size > MAX_SOUND_BYTES) return SIZE_ERROR;
    return null;
}

export const nameFromFile = (file: File) =>
    file.name.replace(/\.[^.]+$/, "").slice(0, SUBMISSION_NAME_MAX_LENGTH);

export const canSubmitSound = ({ file, name }: { file: File | null; name: string }) =>
    file !== null && name.trim() !== "";

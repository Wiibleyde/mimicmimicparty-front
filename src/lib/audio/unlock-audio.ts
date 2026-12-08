import { sharedAudioContext } from "./audio-context";

export function unlockAudio() {
    sharedAudioContext()
        .resume()
        .catch(() => undefined);
}

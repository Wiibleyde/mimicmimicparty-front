let context: AudioContext | null = null;

/**
 * Contexte partagé par le préchargement et la lecture : `decodeAudioData` rééchantillonne le son
 * à la fréquence du contexte qui le décode, le buffer doit donc être joué par ce même contexte.
 */
export function sharedAudioContext(): AudioContext {
    context ??= new AudioContext();
    return context;
}

import { useQuery } from "@tanstack/react-query";
import {
    deletePersonalSound,
    listLibrarySounds,
    listPersonalSounds,
    type PersonalSoundUpload,
    uploadPersonalSound,
} from "@/lib/api/personal-sounds";
import { PLAYER_PACKS_KEY, usePackMutation } from "./use-pack-mutation";

const SOUND_LIBRARY_KEY = "sound-library";
const SOUND_LIBRARY_STALE_MS = 5 * 60_000;

export const usePersonalSounds = () =>
    useQuery({
        queryKey: [PLAYER_PACKS_KEY, "sounds"],
        queryFn: listPersonalSounds,
        retry: false,
    });

export const useDeletePersonalSound = () => usePackMutation(deletePersonalSound);

export type AddToPack = (soundId: string) => Promise<unknown>;

export const useUploadPersonalSound = (addToPack: AddToPack) =>
    usePackMutation(async (upload: PersonalSoundUpload) => {
        const sound = await uploadPersonalSound(upload);
        // L'ajout affiche déjà sa propre erreur ; l'envoi a réussi, le relancer créerait un doublon.
        await addToPack(sound.id).catch(() => {});
    });

export function useSoundCatalogue() {
    const personal = usePersonalSounds();
    const library = useQuery({
        queryKey: [SOUND_LIBRARY_KEY],
        queryFn: listLibrarySounds,
        staleTime: SOUND_LIBRARY_STALE_MS,
        retry: false,
    });

    return {
        sounds: [...(personal.data ?? []), ...(library.data ?? [])],
        pending: personal.isPending || library.isPending,
        error: personal.error ?? library.error,
    };
}

export type SoundCatalogue = ReturnType<typeof useSoundCatalogue>;

import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useEnterLobby } from "@/hooks/room-entry/use-enter-lobby";
import { useEntryProfile } from "@/hooks/room-entry/use-entry-profile";
import { createRoom } from "@/lib/api/rooms";
import { type BannerError, toBannerError } from "@/lib/room-entry/banner-error";

export const useCreateRoomForm = () => {
    const enterLobby = useEnterLobby();
    const profile = useEntryProfile();
    const [bannerError, setBannerError] = useState<BannerError | null>(null);

    const { trimmedPseudo, color, micTested } = profile;
    const canSubmit = trimmedPseudo.length > 0 && micTested;

    const createMutation = useMutation({
        mutationFn: (nickname: string) => createRoom(nickname, color),
        onSuccess: (admission) => enterLobby(admission, { pseudo: trimmedPseudo, color }),
        onError: (error) => setBannerError(toBannerError(error)),
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit || createMutation.isPending) return;

        setBannerError(null);
        createMutation.mutate(trimmedPseudo);
    };

    return {
        ...profile,
        bannerError,
        canSubmit,
        pending: createMutation.isPending,
        handleSubmit,
    };
};

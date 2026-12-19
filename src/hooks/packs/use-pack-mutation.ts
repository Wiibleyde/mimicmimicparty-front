import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToastManager } from "@/components/ui/toast";

export const PLAYER_PACKS_KEY = "player-packs";
const ACTION_ERROR_TOAST_MS = 4000;

type PackMutationOptions = { toastOnError?: boolean; scopeId?: string };

export function usePackMutation<Result, Variables = void>(
    action: (variables: Variables) => Promise<Result>,
    { toastOnError = true, scopeId }: PackMutationOptions = {},
) {
    const queryClient = useQueryClient();
    const { add: addToast } = useToastManager();

    return useMutation({
        mutationFn: action,
        scope: scopeId ? { id: scopeId } : undefined,
        onError: (error) => {
            if (!toastOnError) return;
            addToast({
                title: "Action impossible",
                description: error.message,
                timeout: ACTION_ERROR_TOAST_MS,
            });
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: [PLAYER_PACKS_KEY] }),
    });
}

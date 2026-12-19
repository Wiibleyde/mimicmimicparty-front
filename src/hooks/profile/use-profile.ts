import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACCOUNT_QUERY_KEY } from "@/hooks/auth/account-query-key";
import type { Account } from "@/lib/api/auth";
import { deleteAvatar, updatePseudo, uploadAvatar } from "@/lib/api/profile";

export const useProfileActions = () => {
    const queryClient = useQueryClient();
    const onSuccess = (account: Account) => queryClient.setQueryData(ACCOUNT_QUERY_KEY, account);

    return {
        pseudo: useMutation({ mutationFn: updatePseudo, onSuccess }),
        upload: useMutation({ mutationFn: uploadAvatar, onSuccess }),
        remove: useMutation({ mutationFn: deleteAvatar, onSuccess }),
    };
};

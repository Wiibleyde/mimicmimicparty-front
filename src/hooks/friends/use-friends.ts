import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToastManager } from "@/components/ui/toast";
import {
    acceptFriendRequest,
    blockUser,
    declineFriendRequest,
    fetchFriends,
    removeFriend,
    sendFriendRequest,
    unblockUser,
} from "@/lib/api/friends";

const FRIENDS_QUERY_KEY = ["friends"];
const PRESENCE_REFRESH_MS = 15_000;
const ACTION_ERROR_TOAST_MS = 4000;

export const useFriends = () =>
    useQuery({
        queryKey: FRIENDS_QUERY_KEY,
        queryFn: fetchFriends,
        refetchInterval: PRESENCE_REFRESH_MS,
        retry: false,
    });

const useFriendMutation = (action: (target: string) => Promise<void>, toastOnError: boolean) => {
    const queryClient = useQueryClient();
    const { add: addToast } = useToastManager();

    return useMutation({
        mutationFn: action,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: FRIENDS_QUERY_KEY }),
        onError: (error) => {
            if (!toastOnError) return;
            addToast({
                title: "Action impossible",
                description: error.message,
                timeout: ACTION_ERROR_TOAST_MS,
            });
        },
    });
};

export const useFriendActions = () => ({
    send: useFriendMutation(sendFriendRequest, false),
    accept: useFriendMutation(acceptFriendRequest, true),
    decline: useFriendMutation(declineFriendRequest, true),
    remove: useFriendMutation(removeFriend, true),
    block: useFriendMutation(blockUser, true),
    unblock: useFriendMutation(unblockUser, true),
});

export type FriendActions = ReturnType<typeof useFriendActions>;

import type { FriendList } from "@/lib/api/friends";

export const FRIEND_TABS = [
    { id: "online", label: "En ligne" },
    { id: "all", label: "Tous" },
    { id: "requests", label: "Demandes" },
    { id: "blocked", label: "Bloqués" },
] as const;

export type FriendTab = (typeof FRIEND_TABS)[number]["id"];

export const DEFAULT_FRIEND_TAB: FriendTab = "online";

export const countFriendTab = (list: FriendList, tab: FriendTab): number => {
    switch (tab) {
        case "online":
            return list.friends.filter((friend) => friend.online).length;
        case "all":
            return list.friends.length;
        case "requests":
            return list.incoming.length + list.outgoing.length;
        case "blocked":
            return list.blocked.length;
    }
};

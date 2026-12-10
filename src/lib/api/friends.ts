import { jsonRequest, requestAdmin } from "./admin-request";

export type FriendView = {
    userId: string;
    pseudo: string;
    avatarUrl: string | null;
};

export type FriendList = {
    friends: (FriendView & { online: boolean })[];
    incoming: FriendView[];
    outgoing: FriendView[];
    blocked: FriendView[];
};

export const fetchFriends = () => requestAdmin<FriendList>("/friends");

export const sendFriendRequest = (pseudo: string) =>
    requestAdmin<void>("/friends/requests", jsonRequest("POST", { pseudo }));

export const acceptFriendRequest = (userId: string) =>
    requestAdmin<void>(`/friends/requests/${userId}/accept`, { method: "POST" });

export const declineFriendRequest = (userId: string) =>
    requestAdmin<void>(`/friends/requests/${userId}`, { method: "DELETE" });

export const removeFriend = (userId: string) =>
    requestAdmin<void>(`/friends/${userId}`, { method: "DELETE" });

export const blockUser = (userId: string) =>
    requestAdmin<void>(`/blocks/${userId}`, { method: "POST" });

export const unblockUser = (userId: string) =>
    requestAdmin<void>(`/blocks/${userId}`, { method: "DELETE" });

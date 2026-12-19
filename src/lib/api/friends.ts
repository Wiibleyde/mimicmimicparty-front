import { jsonRequest, requestApi } from "./api-request";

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

export const fetchFriends = () => requestApi<FriendList>("/friends");

export const sendFriendRequest = (pseudo: string) =>
    requestApi<void>("/friends/requests", jsonRequest("POST", { pseudo }));

export const acceptFriendRequest = (userId: string) =>
    requestApi<void>(`/friends/requests/${userId}/accept`, { method: "POST" });

export const declineFriendRequest = (userId: string) =>
    requestApi<void>(`/friends/requests/${userId}`, { method: "DELETE" });

export const removeFriend = (userId: string) =>
    requestApi<void>(`/friends/${userId}`, { method: "DELETE" });

export const blockUser = (userId: string) =>
    requestApi<void>(`/blocks/${userId}`, { method: "POST" });

export const unblockUser = (userId: string) =>
    requestApi<void>(`/blocks/${userId}`, { method: "DELETE" });

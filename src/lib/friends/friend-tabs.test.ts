import { describe, expect, it } from "vitest";
import type { FriendList, FriendView } from "@/lib/api/friends";
import { countFriendTab } from "./friend-tabs";

const view = (userId: string): FriendView => ({ userId, pseudo: userId, avatarUrl: null });

const LIST: FriendList = {
    friends: [
        { ...view("tom"), online: true },
        { ...view("ines"), online: true },
        { ...view("sam"), online: false },
    ],
    incoming: [view("jade")],
    outgoing: [view("nico"), view("max")],
    blocked: [view("bob")],
};

describe("countFriendTab", () => {
    it("counts only online friends in the online tab", () => {
        expect(countFriendTab(LIST, "online")).toBe(2);
    });

    it("counts every friend in the all tab", () => {
        expect(countFriendTab(LIST, "all")).toBe(3);
    });

    it("adds received and sent requests in the requests tab", () => {
        expect(countFriendTab(LIST, "requests")).toBe(3);
    });

    it("counts blocked accounts in the blocked tab", () => {
        expect(countFriendTab(LIST, "blocked")).toBe(1);
    });
});

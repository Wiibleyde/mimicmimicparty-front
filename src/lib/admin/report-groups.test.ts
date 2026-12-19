import { describe, expect, it } from "vitest";
import type { AdminReport } from "@/lib/api/admin-reports";
import { groupReports } from "./report-groups";

const report = (id: string, overrides: Partial<AdminReport> = {}): AdminReport => ({
    id,
    reporterNickname: `reporter-${id}`,
    targetType: "PLAYER",
    reportedUserId: "u1",
    reportedNickname: "Bob",
    soundId: null,
    roomCode: "ABCD",
    roundId: "r1",
    camera: false,
    reason: "OFFENSIVE_AUDIO",
    comment: null,
    createdAt: `2026-12-10T10:00:0${id}.000Z`,
    audioUrl: null,
    ...overrides,
});

describe("groupReports", () => {
    it("regroupe les signalements d'une même imitation", () => {
        const groups = groupReports([report("1"), report("2"), report("3", { roundId: "r2" })]);
        expect(groups.map((group) => group.reports.length)).toEqual([2, 1]);
    });

    it("sépare la caméra d'un joueur de ses autres signalements", () => {
        const groups = groupReports([
            report("1", { roundId: null }),
            report("2", { roundId: null, camera: true }),
        ]);
        expect(groups.map((group) => group.typeLabel)).toEqual(["Joueur", "Caméra"]);
    });

    it("distingue une imitation d'un joueur signalé sans manche", () => {
        const groups = groupReports([report("1"), report("2", { roundId: null })]);
        expect(groups.map((group) => group.typeLabel).sort()).toEqual(["Imitation", "Joueur"]);
    });

    it("trie par nombre de signalements puis par ancienneté", () => {
        const groups = groupReports([
            report("1", { reportedUserId: "u1", reportedNickname: "Ancien" }),
            report("2", { reportedUserId: "u2", reportedNickname: "Populaire" }),
            report("3", { reportedUserId: "u2", reportedNickname: "Populaire" }),
            report("4", { reportedUserId: "u3", reportedNickname: "Récent" }),
        ]);
        expect(groups.map((group) => group.label)).toEqual(["Populaire", "Ancien", "Récent"]);
    });

    it("identifie un invité par sa salle et son pseudo", () => {
        const guest = { reportedUserId: null, reportedNickname: "Invité", roundId: null };
        const groups = groupReports([
            report("1", guest),
            report("2", guest),
            report("3", { ...guest, roomCode: "WXYZ" }),
        ]);
        expect(groups.map((group) => group.reports.length)).toEqual([2, 1]);
    });

    it("regroupe les signalements d'un son et garde l'audio disponible", () => {
        const sound = { targetType: "SOUND" as const, soundId: "abcdef0123", reportedUserId: null };
        const groups = groupReports([
            report("1", { ...sound, reportedNickname: null }),
            report("2", { ...sound, reportedNickname: null, roomCode: "WXYZ" }),
        ]);
        expect(groups).toHaveLength(1);
        expect(groups[0].label).toBe("Son abcdef01");
        expect(groups[0].typeLabel).toBe("Son");
        expect(groups[0].roomCodes).toEqual(["ABCD", "WXYZ"]);
    });

    it("garde l'imitation conservée du groupe", () => {
        const groups = groupReports([
            report("1"),
            report("2", { audioUrl: "/admin/reports/2/audio" }),
        ]);
        expect(groups[0].audioUrl).toBe("/admin/reports/2/audio");
    });
});

const TAKE_UPLOAD_WAIT_MS = 1500;

// Moitié du délai de grâce du back (2 s après la `deadline`) : le reste couvre la latence réseau.
const LATEST_SUBMIT_AFTER_DEADLINE_MS = 1000;

export type PendingTakeUpload = { roundId: string; settled: Promise<unknown> };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));

export const trackTakeUpload = (roundId: string, upload: Promise<unknown>): PendingTakeUpload => ({
    roundId,
    settled: Promise.race([upload, wait(TAKE_UPLOAD_WAIT_MS)]),
});

/** Résout au plus tard 1,5 s après le début de l'envoi et 1 s après `deadline` (heure serveur). */
export async function waitForTakeUpload(
    upload: PendingTakeUpload | null,
    roundId: string,
    deadline: number | null,
    serverNow: () => number,
): Promise<void> {
    if (upload?.roundId !== roundId) return;
    const untilLatest =
        deadline === null
            ? TAKE_UPLOAD_WAIT_MS
            : deadline + LATEST_SUBMIT_AFTER_DEADLINE_MS - serverNow();
    await Promise.race([upload.settled, wait(untilLatest)]);
}

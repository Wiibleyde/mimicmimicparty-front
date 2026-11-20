import { ROOM_CODE_LENGTH } from "./limits";

export type JoinSearch = {
    code?: string;
};

const PARTIAL_ROOM_CODE_PATTERN = new RegExp(`^\\d{1,${ROOM_CODE_LENGTH}}$`);

export const parseJoinSearchCode = (raw: unknown): string | undefined => {
    const code = typeof raw === "number" && Number.isSafeInteger(raw) ? String(raw) : raw;
    return typeof code === "string" && PARTIAL_ROOM_CODE_PATTERN.test(code) ? code : undefined;
};

export const isInvitationCode = (code: string | undefined): boolean =>
    code?.length === ROOM_CODE_LENGTH;

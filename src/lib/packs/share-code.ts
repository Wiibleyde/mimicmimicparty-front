const SHARE_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;

export const SHARE_CODE_INPUT_MAX_LENGTH = 20;

export function parseShareCode(input: string): string | null {
    const code = input.trim().toUpperCase();
    return SHARE_CODE_PATTERN.test(code) ? code : null;
}

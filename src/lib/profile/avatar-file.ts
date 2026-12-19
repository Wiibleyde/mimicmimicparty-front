const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const FORMAT_ERROR = "Formats acceptés : PNG, JPEG, WebP";
const SIZE_ERROR = "L'image dépasse 2 Mio";

export const AVATAR_FILE_ACCEPT = AVATAR_TYPES.join(",");

export function avatarFileError(file: File): string | null {
    if (!AVATAR_TYPES.includes(file.type)) return FORMAT_ERROR;
    if (file.size > MAX_AVATAR_BYTES) return SIZE_ERROR;
    return null;
}

export type RegisterSearch = {
    pseudo?: string;
};

export const parseRegisterSearchPseudo = (value: unknown): string | undefined =>
    typeof value === "string" && value.trim() ? value.trim() : undefined;

import { jsonRequest, requestApi } from "./api-request";
import type { Account } from "./auth";

export const updatePseudo = (pseudo: string) =>
    requestApi<Account>("/me", jsonRequest("PATCH", { pseudo }));

export const uploadAvatar = (file: File) =>
    requestApi<Account>("/me/avatar", {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
    });

export const deleteAvatar = () => requestApi<Account>("/me/avatar", { method: "DELETE" });

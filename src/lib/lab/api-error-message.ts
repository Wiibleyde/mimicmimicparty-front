import { LabApiError } from "@/lib/api/lab";

export function apiErrorMessage(error: unknown): string {
    if (!(error instanceof LabApiError)) return "Une erreur inattendue est survenue.";
    if (error.code === "UNAUTHORIZED") return "Clé admin refusée.";
    if (error.code === "NOT_FOUND") return "ADMIN_API_KEY n'est pas configurée sur le back.";
    return error.message;
}

import { useToastManager } from "@/components/ui/toast";
import { useAuth } from "@/hooks/auth/use-auth";
import { mapAuthError } from "@/lib/auth/auth-errors";

const LOGOUT_ERROR_TOAST_MS = 4000;

export const useLogout = () => {
    const { logout } = useAuth();
    const { add: addToast } = useToastManager();

    return async () => {
        try {
            await logout();
            return true;
        } catch (error) {
            addToast({
                title: "Déconnexion impossible",
                description: mapAuthError(error).banner,
                timeout: LOGOUT_ERROR_TOAST_MS,
            });
            return false;
        }
    };
};

const ADMIN_KEY_STORAGE = "lab-admin-key";

export const storedAdminKey = () => {
    try {
        return sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? "";
    } catch {
        return "";
    }
};

export const storeAdminKey = (key: string) => {
    try {
        if (key) sessionStorage.setItem(ADMIN_KEY_STORAGE, key);
        else sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch {
        // Stockage indisponible : la clé reste en mémoire jusqu'au rechargement.
    }
};

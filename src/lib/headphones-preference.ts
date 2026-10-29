const STORAGE_KEY = "uses-headphones";

export const getUsesHeadphones = (): boolean => {
    try {
        return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
        return false;
    }
};

export const storeUsesHeadphones = () => {
    try {
        localStorage.setItem(STORAGE_KEY, "true");
    } catch {
        // Stockage indisponible (navigation privée, cookies bloqués) : le bandeau réapparaîtra.
    }
};

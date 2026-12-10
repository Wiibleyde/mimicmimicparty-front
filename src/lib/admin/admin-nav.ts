import type { Account } from "@/lib/api/auth";
import { paths } from "@/lib/paths";

type AdminNavItem = {
    label: string;
    to: string;
    adminOnly?: boolean;
};

const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
    { label: "Tableau de bord", to: paths.admin },
    { label: "Sons", to: paths.adminSounds, adminOnly: true },
    { label: "Packs", to: paths.adminPacks, adminOnly: true },
    { label: "Propositions", to: paths.adminSubmissions },
    { label: "Signalements", to: paths.adminReports },
];

export const adminNavItems = (role: Account["role"]) =>
    ADMIN_NAV_ITEMS.filter((item) => !item.adminOnly || role === "ADMIN");

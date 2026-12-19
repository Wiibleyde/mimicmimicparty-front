import { createContext } from "react";
import type { Account, Credentials, Registration } from "@/lib/api/auth";

export type AuthContextValue = {
    account: Account | null;
    loading: boolean;
    login: (credentials: Credentials) => Promise<Account>;
    register: (registration: Registration) => Promise<Account>;
    logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

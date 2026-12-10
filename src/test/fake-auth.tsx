import { AuthContext } from "@/hooks/auth/auth-context";
import type { Account } from "@/lib/api/auth";

export const FAKE_ACCOUNT: Account = {
    id: "1",
    email: "alice@example.com",
    pseudo: "Alice",
    avatarUrl: null,
    role: "PLAYER",
};

const unused = async () => {
    throw new Error("not available in this fake");
};

export const FakeAuth = ({
    account = null,
    children,
}: {
    account?: Account | null;
    children: React.ReactNode;
}) => (
    <AuthContext.Provider
        value={{ account, loading: false, login: unused, register: unused, logout: unused }}
    >
        {children}
    </AuthContext.Provider>
);

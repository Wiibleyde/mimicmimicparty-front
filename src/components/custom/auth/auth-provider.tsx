import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { ACCOUNT_QUERY_KEY } from "@/hooks/auth/account-query-key";
import { AuthContext, type AuthContextValue } from "@/hooks/auth/auth-context";
import { fetchCurrentAccount, loginAccount, logoutAccount, registerAccount } from "@/lib/api/auth";

const ACCOUNT_STALE_MS = 30_000;

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const queryClient = useQueryClient();
    const { data, isPending } = useQuery({
        queryKey: ACCOUNT_QUERY_KEY,
        queryFn: fetchCurrentAccount,
        staleTime: ACCOUNT_STALE_MS,
        retry: false,
    });

    const value = useMemo<AuthContextValue>(() => {
        const signIn = async (request: Promise<Awaited<ReturnType<typeof loginAccount>>>) => {
            const account = await request;
            queryClient.setQueryData(ACCOUNT_QUERY_KEY, account);
            return account;
        };

        return {
            account: data ?? null,
            loading: isPending,
            login: (credentials) => signIn(loginAccount(credentials)),
            register: (registration) => signIn(registerAccount(registration)),
            logout: async () => {
                await logoutAccount();
                queryClient.setQueryData(ACCOUNT_QUERY_KEY, null);
                queryClient.removeQueries({
                    predicate: (query) => query.queryKey[0] !== ACCOUNT_QUERY_KEY[0],
                });
            },
        };
    }, [data, isPending, queryClient]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;

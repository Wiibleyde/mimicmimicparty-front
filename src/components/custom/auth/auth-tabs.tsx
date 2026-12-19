import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import type { AuthMode } from "@/lib/auth/auth-mode";
import { paths } from "@/lib/paths";

const TABS: { mode: AuthMode; label: string; to: string }[] = [
    { mode: "login", label: "Connexion", to: paths.login },
    { mode: "register", label: "Inscription", to: paths.register },
];

const AuthTabs = ({ mode }: { mode: AuthMode }) => (
    <div className="flex w-full gap-2">
        {TABS.map((tab) => (
            <Button
                key={tab.mode}
                variant={tab.mode === mode ? "default" : "neutral"}
                className="min-w-0 flex-1"
                nativeButton={false}
                render={
                    <Link
                        to={tab.to}
                        replace
                        aria-current={tab.mode === mode ? "page" : undefined}
                    />
                }
            >
                {tab.label}
            </Button>
        ))}
    </div>
);

export default AuthTabs;

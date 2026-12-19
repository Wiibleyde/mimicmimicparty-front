import { Link } from "@tanstack/react-router";
import CenteredPage from "@/components/custom/centered-page";
import { Button } from "@/components/ui/button";
import type { AuthMode } from "@/lib/auth/auth-mode";
import AuthPitch from "./auth-pitch";
import LoginForm from "./login-form";
import RegisterForm from "./register-form";

type AuthPageProps = {
    mode: AuthMode;
    guestPseudo?: string;
};

const AuthPage = ({ mode, guestPseudo }: AuthPageProps) => {
    return (
        <CenteredPage
            headerButtons={[
                <Button
                    key="guest"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Jouer sans compte
                </Button>,
            ]}
        >
            <div className="flex w-full flex-1 flex-col gap-6 md:flex-none md:flex-row md:items-center md:justify-center md:gap-16">
                <AuthPitch mode={mode} />
                <div className="flex w-full flex-col gap-5 md:w-130 md:shrink-0 md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:p-8 md:shadow-shadow">
                    {mode === "login" ? <LoginForm /> : <RegisterForm guestPseudo={guestPseudo} />}
                </div>
            </div>
        </CenteredPage>
    );
};

export default AuthPage;

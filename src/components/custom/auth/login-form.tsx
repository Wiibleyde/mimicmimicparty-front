import { Button } from "@/components/ui/button";
import { useLoginForm } from "@/hooks/auth/use-login-form";
import AuthAlternative from "./auth-alternative";
import AuthFormBanner from "./auth-form-banner";
import AuthTabs from "./auth-tabs";
import EmailPasswordFields from "./email-password-fields";

const LoginForm = () => {
    const form = useLoginForm();

    return (
        <>
            <AuthTabs mode="login" />
            <form onSubmit={form.handleSubmit} noValidate className="flex w-full flex-col gap-5">
                {form.errors.banner && <AuthFormBanner message={form.errors.banner} />}
                <EmailPasswordFields {...form} />
                <Button type="submit" size="lg" className="w-full" disabled={form.pending}>
                    Se connecter
                </Button>
            </form>
            <AuthAlternative />
        </>
    );
};

export default LoginForm;

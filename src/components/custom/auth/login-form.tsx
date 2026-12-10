import { Button } from "@/components/ui/button";
import { useLoginForm } from "@/hooks/auth/use-login-form";
import AuthAlternative from "./auth-alternative";
import AuthField from "./auth-field";
import AuthFormBanner from "./auth-form-banner";
import AuthTabs from "./auth-tabs";

const LoginForm = () => {
    const form = useLoginForm();

    return (
        <>
            <AuthTabs mode="login" />
            <form onSubmit={form.handleSubmit} noValidate className="flex w-full flex-col gap-5">
                {form.errors.banner && <AuthFormBanner message={form.errors.banner} />}
                <AuthField
                    id="email"
                    label="E-mail"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(value) => {
                        form.setEmail(value);
                        form.clearFieldError("email");
                    }}
                    error={form.errors.fields.email}
                />
                <AuthField
                    id="password"
                    label="Mot de passe"
                    type="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(value) => {
                        form.setPassword(value);
                        form.clearFieldError("password");
                    }}
                    error={form.errors.fields.password}
                />
                <Button type="submit" size="lg" className="w-full" disabled={form.pending}>
                    Se connecter
                </Button>
            </form>
            <AuthAlternative />
        </>
    );
};

export default LoginForm;

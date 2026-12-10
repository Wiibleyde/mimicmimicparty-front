import { Button } from "@/components/ui/button";
import { useRegisterForm } from "@/hooks/auth/use-register-form";
import { PSEUDO_MAX_LENGTH } from "@/lib/auth/auth-validation";
import AuthAlternative from "./auth-alternative";
import AuthField from "./auth-field";
import AuthFormBanner from "./auth-form-banner";
import AuthTabs from "./auth-tabs";
import AuthWelcome from "./auth-welcome";
import GuestBanner from "./guest-banner";
import TermsCheckbox from "./terms-checkbox";

type RegisterFormProps = {
    guestPseudo: string | undefined;
};

const RegisterForm = ({ guestPseudo }: RegisterFormProps) => {
    const form = useRegisterForm(guestPseudo ?? "");

    if (form.created) return <AuthWelcome pseudo={form.pseudo.trim()} />;

    return (
        <>
            <AuthTabs mode="register" />
            <form onSubmit={form.handleSubmit} noValidate className="flex w-full flex-col gap-5">
                {guestPseudo && <GuestBanner pseudo={guestPseudo} />}
                {form.errors.banner && <AuthFormBanner message={form.errors.banner} />}
                <AuthField
                    id="pseudo"
                    label="Pseudo"
                    autoComplete="username"
                    maxLength={PSEUDO_MAX_LENGTH}
                    value={form.pseudo}
                    onChange={(value) => {
                        form.setPseudo(value);
                        form.clearFieldError("pseudo");
                    }}
                    error={form.errors.fields.pseudo}
                />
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
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(value) => {
                        form.setPassword(value);
                        form.clearFieldError("password");
                    }}
                    error={form.errors.fields.password}
                />
                <TermsCheckbox
                    checked={form.termsAccepted}
                    onChange={(checked) => {
                        form.setTermsAccepted(checked);
                        form.clearFieldError("terms");
                    }}
                    error={form.errors.fields.terms}
                />
                <Button type="submit" size="lg" className="w-full" disabled={form.pending}>
                    Créer mon compte
                </Button>
            </form>
            <AuthAlternative />
        </>
    );
};

export default RegisterForm;

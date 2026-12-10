import type { AuthFailure } from "@/lib/auth/auth-errors";
import type { RegisterField } from "@/lib/auth/auth-validation";
import AuthField from "./auth-field";

type EmailPasswordFieldsProps = {
    email: string;
    password: string;
    setEmail: (value: string) => void;
    setPassword: (value: string) => void;
    errors: AuthFailure;
    clearFieldError: (field: RegisterField) => void;
    newPassword?: boolean;
};

const EmailPasswordFields = ({
    email,
    password,
    setEmail,
    setPassword,
    errors,
    clearFieldError,
    newPassword,
}: EmailPasswordFieldsProps) => (
    <>
        <AuthField
            id="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(value) => {
                setEmail(value);
                clearFieldError("email");
            }}
            error={errors.fields.email}
        />
        <AuthField
            id="password"
            label="Mot de passe"
            type="password"
            autoComplete={newPassword ? "new-password" : "current-password"}
            value={password}
            onChange={(value) => {
                setPassword(value);
                clearFieldError("password");
            }}
            error={errors.fields.password}
        />
    </>
);

export default EmailPasswordFields;

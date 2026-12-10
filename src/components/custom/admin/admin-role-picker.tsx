import { Button } from "@/components/ui/button";
import { ADMIN_LOGIN_ROLES, type AdminLoginRole, roleLabel } from "@/lib/admin/admin-access";
import { cn } from "@/lib/utils";
import { adminLabelClassName } from "./admin-styles";

type AdminRolePickerProps = {
    value: AdminLoginRole;
    onChange: (role: AdminLoginRole) => void;
};

const AdminRolePicker = ({ value, onChange }: AdminRolePickerProps) => (
    <fieldset className="flex flex-col gap-1.5">
        <legend className={cn(adminLabelClassName, "mb-1.5 leading-[1.3]")}>Rôle</legend>
        <div className="flex gap-2">
            {ADMIN_LOGIN_ROLES.map((role) => (
                <Button
                    key={role}
                    type="button"
                    size="sm"
                    variant={role === value ? "default" : "neutral"}
                    aria-pressed={role === value}
                    onClick={() => onChange(role)}
                >
                    {roleLabel(role)}
                </Button>
            ))}
        </div>
    </fieldset>
);

export default AdminRolePicker;

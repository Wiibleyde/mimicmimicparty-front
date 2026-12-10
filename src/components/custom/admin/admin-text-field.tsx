import { useId } from "react";
import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AdminTextFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    maxLength?: number;
    required?: boolean;
};

const AdminTextField = ({ label, value, onChange, ...input }: AdminTextFieldProps) => {
    const id = useId();
    return (
        <>
            <Label htmlFor={id} className={adminLabelClassName}>
                {label}
            </Label>
            <Input
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                {...input}
            />
        </>
    );
};

export default AdminTextField;

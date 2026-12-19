import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type TextFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    labelClassName?: string;
    placeholder?: string;
    maxLength?: number;
    required?: boolean;
};

const TextField = ({ label, value, onChange, labelClassName, ...input }: TextFieldProps) => {
    const id = useId();
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={id} className={labelClassName}>
                {label}
            </Label>
            <Input
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                {...input}
            />
        </div>
    );
};

export default TextField;

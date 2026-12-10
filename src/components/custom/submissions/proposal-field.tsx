import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProposalFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    maxLength: number;
    placeholder?: string;
    required?: boolean;
};

const ProposalField = ({ label, value, onChange, ...input }: ProposalFieldProps) => {
    const id = useId();
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                {...input}
            />
        </div>
    );
};

export default ProposalField;

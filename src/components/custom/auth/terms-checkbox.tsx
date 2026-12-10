import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type TermsCheckboxProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
};

const TermsCheckbox = ({ checked, onChange, error }: TermsCheckboxProps) => (
    <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2.5">
            <Checkbox
                id="terms"
                checked={checked}
                onCheckedChange={onChange}
                className="size-5.5 rounded-base outline-border data-checked:bg-chart-4"
            />
            <Label htmlFor="terms" className="cursor-pointer text-sm font-medium leading-[1.45]">
                J'accepte les conditions d'utilisation
            </Label>
        </div>
        {error && <p className="text-sm text-main">{error}</p>}
    </div>
);

export default TermsCheckbox;

import { useId } from "react";
import ToggleSwitch from "@/components/custom/toggle-switch";
import SettingRow from "./setting-row";

type ToggleSettingRowProps = {
    label: string;
    hint: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
};

const ToggleSettingRow = ({ label, hint, ...toggle }: ToggleSettingRowProps) => {
    const labelId = useId();
    const hintId = useId();
    return (
        <SettingRow label={label} labelId={labelId} hint={hint} hintId={hintId}>
            <ToggleSwitch {...toggle} aria-labelledby={labelId} aria-describedby={hintId} />
        </SettingRow>
    );
};

export default ToggleSettingRow;

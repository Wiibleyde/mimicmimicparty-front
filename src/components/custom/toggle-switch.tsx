import { Switch } from "@base-ui/react/switch";

type ToggleSwitchProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    "aria-labelledby": string;
    "aria-describedby"?: string;
};

const ToggleSwitch = ({ checked, onChange, disabled, ...aria }: ToggleSwitchProps) => (
    <Switch.Root
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        className="flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-border bg-background p-0.5 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 data-checked:bg-chart-4 data-disabled:cursor-not-allowed data-disabled:opacity-50"
        {...aria}
    >
        <Switch.Thumb className="size-6 rounded-full border-2 border-border bg-secondary-background transition-transform data-checked:translate-x-6" />
    </Switch.Root>
);

export default ToggleSwitch;

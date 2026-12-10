type TermsCheckboxProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
};

const TermsCheckbox = ({ checked, onChange, error }: TermsCheckboxProps) => (
    <div className="flex flex-col gap-1.5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium leading-[1.45] text-foreground">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="peer sr-only"
            />
            <span
                aria-hidden="true"
                className="flex size-5.5 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background font-bold text-transparent peer-checked:bg-chart-4 peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2"
            >
                ✓
            </span>
            J'accepte les conditions d'utilisation
        </label>
        {error && <p className="text-sm text-main">{error}</p>}
    </div>
);

export default TermsCheckbox;

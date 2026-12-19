type SettingRowProps = {
    labelId?: string;
    hintId?: string;
    label: string;
    hint: string;
    children: React.ReactNode;
};

const SettingRow = ({ labelId, hintId, label, hint, children }: SettingRowProps) => (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
        <div className="min-w-0">
            <p id={labelId} className="font-bold text-foreground">
                {label}
            </p>
            <p id={hintId} className="text-sm leading-snug text-muted-foreground">
                {hint}
            </p>
        </div>
        {children}
    </div>
);

export default SettingRow;

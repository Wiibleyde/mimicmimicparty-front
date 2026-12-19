type SectionTitleProps = { children: React.ReactNode; aside?: React.ReactNode };

const SectionTitle = ({ children, aside }: SectionTitleProps) => (
    <div className="flex min-h-7 items-baseline justify-between gap-3">
        <h2 className="font-grotesque text-xl font-extrabold text-foreground">{children}</h2>
        {aside && <p className="text-sm text-muted-foreground">{aside}</p>}
    </div>
);

export default SectionTitle;

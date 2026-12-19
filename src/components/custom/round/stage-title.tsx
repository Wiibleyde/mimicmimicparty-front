type StageTitleProps = {
    eyebrow?: string;
    title: React.ReactNode;
    children?: React.ReactNode;
};

/** Annonce de l'étape en cours : `status` la fait lire aux lecteurs d'écran quand elle change. */
const StageTitle = ({ eyebrow, title, children }: StageTitleProps) => (
    <div className="flex flex-col items-center gap-1.5 text-center">
        {eyebrow && (
            <p className="font-mono text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
                {eyebrow}
            </p>
        )}
        <h1 className="font-grotesque text-4xl leading-[1.05] font-extrabold tracking-[-0.02em] text-balance text-foreground lg:text-5xl">
            <span role="status">{title}</span>
        </h1>
        {children && <p className="max-w-md text-base text-muted-foreground">{children}</p>}
    </div>
);

export default StageTitle;

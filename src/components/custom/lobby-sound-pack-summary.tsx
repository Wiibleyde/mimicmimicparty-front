const LobbySoundPackSummary = () => {
    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Pack de sons</p>
            <div className="flex flex-wrap items-start gap-2.5">
                <span className="inline-flex h-9 items-center rounded-base border-2 border-border bg-main px-3 text-sm font-base text-main-foreground shadow-shadow">
                    Aléatoire
                </span>
            </div>
        </div>
    );
};

export default LobbySoundPackSummary;

const StageTimer = ({ seconds }: { seconds: number }) => (
    <p
        role="timer"
        className="rounded-base border-2 border-border bg-chart-3 px-4 py-1 font-grotesque text-3xl font-extrabold text-foreground"
    >
        {seconds} s
    </p>
);

export default StageTimer;

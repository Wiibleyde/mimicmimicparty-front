import { cn } from "@/lib/utils";

const RoundStage = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <section
        className={cn(
            "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-base border-2 border-border bg-secondary-background px-4 py-6 shadow-shadow lg:gap-6 lg:px-10 lg:py-8",
            className,
        )}
    >
        {children}
    </section>
);

export default RoundStage;

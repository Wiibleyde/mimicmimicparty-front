import { useId } from "react";

type PackSectionProps = {
    title: string;
    query: { isPending: boolean; error: Error | null; data?: readonly unknown[] };
    emptyMessage: string;
    form?: React.ReactNode;
    children: React.ReactNode;
};

const PackSection = ({ title, query, emptyMessage, form, children }: PackSectionProps) => {
    const titleId = useId();

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-3">
            <h2 id={titleId} className="font-grotesque text-2xl font-bold">
                {title}
            </h2>
            {form}
            {query.isPending && <p className="text-muted-foreground">Chargement...</p>}
            {query.error && (
                <p role="alert" className="text-sm text-red-600">
                    {query.error.message}
                </p>
            )}
            {query.data?.length === 0 && <p className="text-muted-foreground">{emptyMessage}</p>}
            <ul className="flex flex-col gap-3">{children}</ul>
        </section>
    );
};

export default PackSection;

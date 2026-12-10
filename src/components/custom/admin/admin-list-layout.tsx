import type { ReactNode } from "react";
import AdminErrorText from "@/components/custom/admin/admin-error-text";
import { cn } from "@/lib/utils";

type AdminListLayoutProps = {
    error: Error | null;
    pending: boolean;
    refreshing: boolean;
    table: ReactNode;
    pager: ReactNode;
    panel: ReactNode;
    panelClassName?: string;
};

const AdminListLayout = ({
    error,
    pending,
    refreshing,
    table,
    pager,
    panel,
    panelClassName = "xl:w-80",
}: AdminListLayoutProps) => (
    <>
        {error && <AdminErrorText message={error.message} />}
        {pending ? (
            <p className="text-muted-foreground">Chargement...</p>
        ) : (
            <div className="flex flex-col items-start gap-6 xl:flex-row">
                <div
                    aria-busy={refreshing}
                    className={cn(
                        "flex w-full min-w-0 flex-1 flex-col gap-3",
                        refreshing && "opacity-50",
                    )}
                >
                    {table}
                    {pager}
                </div>
                {panel && <div className={cn("w-full xl:shrink-0", panelClassName)}>{panel}</div>}
            </div>
        )}
    </>
);

export default AdminListLayout;

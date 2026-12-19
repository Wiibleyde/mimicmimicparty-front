import type { ReactNode } from "react";
import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { cn } from "@/lib/utils";

type AdminTableShellProps = {
    columns: readonly string[];
    emptyLabel: string;
    empty: boolean;
    children: ReactNode;
};

const AdminTableShell = ({ columns, emptyLabel, empty, children }: AdminTableShellProps) => (
    <div className={cn("overflow-x-auto", adminPanelClassName)}>
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b-2 border-border">
                    {columns.map((column) => (
                        <th
                            key={column}
                            scope="col"
                            className={cn("px-4 py-3", adminLabelClassName)}
                        >
                            {column}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {empty && (
                    <tr>
                        <td colSpan={columns.length} className="px-4 py-6 text-muted-foreground">
                            {emptyLabel}
                        </td>
                    </tr>
                )}
                {children}
            </tbody>
        </table>
    </div>
);

export default AdminTableShell;

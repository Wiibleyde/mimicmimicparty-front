import { Button } from "@/components/ui/button";
import { pageCount } from "@/lib/admin/pagination";

type AdminPagerProps = {
    page: number;
    pageSize: number;
    total: number;
    totalLabel: string;
    onChange: (page: number) => void;
};

const AdminPager = ({ page, pageSize, total, totalLabel, onChange }: AdminPagerProps) => {
    const last = pageCount({ total, pageSize });
    return (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{totalLabel}</p>
            <div className="flex items-center gap-2">
                <Button
                    size="xs"
                    variant="neutral"
                    disabled={page <= 1}
                    onClick={() => onChange(page - 1)}
                >
                    Précédent
                </Button>
                <span className="text-sm font-bold">
                    Page {page} / {last}
                </span>
                <Button
                    size="xs"
                    variant="neutral"
                    disabled={page >= last}
                    onClick={() => onChange(page + 1)}
                >
                    Suivant
                </Button>
            </div>
        </nav>
    );
};

export default AdminPager;

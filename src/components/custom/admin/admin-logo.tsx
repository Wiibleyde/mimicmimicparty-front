import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const AdminLogo = ({ inline = false }: { inline?: boolean }) => (
    <div className={cn("flex gap-2", inline ? "items-center gap-2.5" : "flex-col items-start")}>
        <span className="flex items-center gap-2 font-grotesque text-base font-bold">
            <span className="size-4.5 rounded-full bg-main" aria-hidden="true" />
            Mimic Party x2
        </span>
        <Badge className="bg-chart-5 text-sm">Console admin</Badge>
    </div>
);

export default AdminLogo;

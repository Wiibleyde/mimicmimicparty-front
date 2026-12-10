import { Badge } from "@/components/ui/badge";

const AdminLogo = () => (
    <div className="flex flex-col items-start gap-2">
        <span className="flex items-center gap-2 font-grotesque text-base font-bold">
            <span className="size-4.5 rounded-full bg-main" aria-hidden="true" />
            Mimic Party x2
        </span>
        <Badge className="bg-chart-5">Console admin</Badge>
    </div>
);

export default AdminLogo;

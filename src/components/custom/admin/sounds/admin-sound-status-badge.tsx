import { Badge } from "@/components/ui/badge";

const AdminSoundStatusBadge = ({ active }: { active: boolean }) => (
    <Badge className={active ? "bg-chart-4" : "bg-main"}>{active ? "Actif" : "Inactif"}</Badge>
);

export default AdminSoundStatusBadge;

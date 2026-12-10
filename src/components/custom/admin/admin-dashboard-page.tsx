import PageTitle from "@/components/custom/page-title";
import { cn } from "@/lib/utils";
import AdminLiveRoomsTable from "./admin-live-rooms-table";
import AdminStatCards from "./admin-stat-cards";
import { adminPanelClassName } from "./admin-styles";

const AdminDashboardPage = () => (
    <>
        <PageTitle>Tableau de bord</PageTitle>
        <AdminStatCards />
        <section
            aria-labelledby="connected-chart"
            className={cn(adminPanelClassName, "flex flex-col gap-4 p-5")}
        >
            <h2 id="connected-chart" className="font-grotesque text-xl font-bold">
                Joueurs connectés - 24 h
            </h2>
            <p className="text-sm text-muted-foreground">Aucune donnée pour le moment.</p>
        </section>
        <AdminLiveRoomsTable />
    </>
);

export default AdminDashboardPage;

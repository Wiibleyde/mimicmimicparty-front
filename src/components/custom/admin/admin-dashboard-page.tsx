import PageTitle from "@/components/custom/page-title";
import AdminLiveRoomsTable from "./admin-live-rooms-table";
import AdminStatCards from "./admin-stat-cards";

const AdminDashboardPage = () => (
    <>
        <PageTitle>Tableau de bord</PageTitle>
        <AdminStatCards />
        <section
            aria-labelledby="connected-chart"
            className="flex flex-col gap-4 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow"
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

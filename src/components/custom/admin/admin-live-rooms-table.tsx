import AdminTableShell from "@/components/custom/admin/admin-table-shell";

const COLUMNS = ["Code", "Hôte", "Joueurs", "Mode", "Durée", "Actions"];

const AdminLiveRoomsTable = () => (
    <section aria-labelledby="live-rooms" className="flex flex-col gap-3">
        <h2 id="live-rooms" className="font-grotesque text-2xl font-bold">
            Salles en cours
        </h2>
        <AdminTableShell columns={COLUMNS} emptyLabel="Aucune salle en cours." empty>
            {null}
        </AdminTableShell>
    </section>
);

export default AdminLiveRoomsTable;

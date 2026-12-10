const COLUMNS = ["Code", "Hôte", "Joueurs", "Mode", "Durée", "Actions"];

const AdminLiveRoomsTable = () => (
    <section aria-labelledby="live-rooms" className="flex flex-col gap-3">
        <h2 id="live-rooms" className="font-grotesque text-2xl font-bold">
            Salles en cours
        </h2>
        <div className="overflow-x-auto rounded-base border-2 border-border bg-secondary-background shadow-shadow">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b-2 border-border">
                        {COLUMNS.map((column) => (
                            <th
                                key={column}
                                scope="col"
                                className="px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground"
                            >
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colSpan={COLUMNS.length} className="px-4 py-6 text-muted-foreground">
                            Aucune salle en cours.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
);

export default AdminLiveRoomsTable;

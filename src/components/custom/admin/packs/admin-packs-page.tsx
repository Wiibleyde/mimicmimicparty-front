import { useState } from "react";
import PageTitle from "@/components/custom/page-title";
import { useAdminPackLibrary } from "@/hooks/admin/use-admin-pack-library";
import AdminPackCreateForm from "./admin-pack-create-form";
import AdminPackEditor from "./admin-pack-editor";
import AdminPackList from "./admin-pack-list";

const AdminPacksPage = () => {
    const library = useAdminPackLibrary();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = library.packs.find((pack) => pack.id === selectedId) ?? null;
    const error = library.packsError ?? library.catalogueError;

    return (
        <>
            <PageTitle>Packs de sons</PageTitle>
            <AdminPackCreateForm
                create={library.create}
                onCreated={(pack) => setSelectedId(pack.id)}
            />
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error.message}
                </p>
            )}
            {library.packsPending ? (
                <p className="text-muted-foreground">Chargement...</p>
            ) : (
                <div className="flex flex-col items-start gap-6 xl:flex-row">
                    <div className="w-full min-w-0 flex-1">
                        <AdminPackList
                            packs={library.packs}
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                        />
                    </div>
                    {selected && (
                        <div className="w-full xl:w-[28rem] xl:shrink-0">
                            <AdminPackEditor
                                key={selected.id}
                                pack={selected}
                                catalogue={library.catalogue}
                                catalogueReady={!library.cataloguePending}
                                save={library.save}
                            />
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default AdminPacksPage;

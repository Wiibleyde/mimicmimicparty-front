import { useState } from "react";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { filterSounds, type SoundFilter } from "@/lib/admin/sound-filter";
import AdminSoundFilters from "./admin-sound-filters";
import AdminSoundPanel from "./admin-sound-panel";
import AdminSoundUploadDialog from "./admin-sound-upload-dialog";
import AdminSoundsTable from "./admin-sounds-table";

const AdminSoundsPage = () => {
    const { sounds, pending, error, upload, update } = useAdminSounds();
    const [filter, setFilter] = useState<SoundFilter>("all");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const selected = sounds.find((sound) => sound.id === selectedId) ?? null;

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PageTitle>Bibliothèque de sons</PageTitle>
                <Button onClick={() => setUploading(true)}>+ Ajouter un son</Button>
            </div>
            <AdminSoundFilters sounds={sounds} value={filter} onChange={setFilter} />
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error.message}
                </p>
            )}
            {pending ? (
                <p className="text-muted-foreground">Chargement...</p>
            ) : (
                <div className="flex flex-col items-start gap-6 xl:flex-row">
                    <div className="w-full min-w-0 flex-1">
                        <AdminSoundsTable
                            sounds={filterSounds(sounds, filter)}
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                        />
                    </div>
                    {selected && (
                        <div className="w-full xl:w-80 xl:shrink-0">
                            <AdminSoundPanel key={selected.id} sound={selected} update={update} />
                        </div>
                    )}
                </div>
            )}
            <AdminSoundUploadDialog
                open={uploading}
                upload={upload}
                onClose={() => setUploading(false)}
            />
        </>
    );
};

export default AdminSoundsPage;

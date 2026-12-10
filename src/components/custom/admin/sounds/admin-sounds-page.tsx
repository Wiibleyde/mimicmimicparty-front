import { useState } from "react";
import AdminListLayout from "@/components/custom/admin/admin-list-layout";
import AdminPager from "@/components/custom/admin/admin-pager";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAdminPacks, useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { usePageClamp } from "@/hooks/admin/use-page-clamp";
import { NO_FILTERS, type SoundFilters, soundQuery } from "@/lib/admin/sound-filter";
import AdminSoundFilters from "./admin-sound-filters";
import AdminSoundPanel from "./admin-sound-panel";
import AdminSoundUploadDialog from "./admin-sound-upload-dialog";
import AdminSoundsTable from "./admin-sounds-table";

const AdminSoundsPage = () => {
    const [filters, setFilters] = useState<SoundFilters>(NO_FILTERS);
    const [pageNumber, setPageNumber] = useState(1);
    const { page, pending, refreshing, error, upload, update, regenerate } = useAdminSounds(
        soundQuery(filters, pageNumber),
    );
    const packs = useAdminPacks();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const sounds = page?.items ?? [];
    const selected = sounds.find((sound) => sound.id === selectedId) ?? null;

    usePageClamp(page, setPageNumber);

    const changeFilters = (next: SoundFilters) => {
        setFilters(next);
        setPageNumber(1);
    };

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PageTitle>Bibliothèque de sons</PageTitle>
                <Button onClick={() => setUploading(true)}>+ Ajouter un son</Button>
            </div>
            <AdminSoundFilters
                value={filters}
                categories={page?.categories ?? []}
                packs={packs.data ?? []}
                onChange={changeFilters}
            />
            <AdminListLayout
                error={error}
                pending={pending}
                refreshing={refreshing}
                table={
                    <AdminSoundsTable
                        sounds={sounds}
                        selectedId={selectedId}
                        onSelect={setSelectedId}
                    />
                }
                pager={
                    page && (
                        <AdminPager
                            page={page.page}
                            pageSize={page.pageSize}
                            total={page.total}
                            totalLabel={`${page.total} ${page.total > 1 ? "sons" : "son"}`}
                            onChange={setPageNumber}
                        />
                    )
                }
                panel={
                    selected && (
                        <AdminSoundPanel
                            key={selected.id}
                            sound={selected}
                            update={update}
                            regenerate={regenerate}
                        />
                    )
                }
            />
            <AdminSoundUploadDialog
                open={uploading}
                upload={upload}
                onClose={() => setUploading(false)}
            />
        </>
    );
};

export default AdminSoundsPage;

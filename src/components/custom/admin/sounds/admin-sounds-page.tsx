import { useEffect, useState } from "react";
import AdminPager from "@/components/custom/admin/admin-pager";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAdminPacks, useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { pageCount } from "@/lib/admin/pagination";
import { NO_FILTERS, type SoundFilters, soundQuery } from "@/lib/admin/sound-filter";
import { cn } from "@/lib/utils";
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

    useEffect(() => {
        if (page && page.items.length === 0 && page.page > 1) setPageNumber(pageCount(page));
    }, [page]);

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
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error.message}
                </p>
            )}
            {pending ? (
                <p className="text-muted-foreground">Chargement...</p>
            ) : (
                <div className="flex flex-col items-start gap-6 xl:flex-row">
                    <div
                        aria-busy={refreshing}
                        className={cn(
                            "flex w-full min-w-0 flex-1 flex-col gap-3",
                            refreshing && "opacity-50",
                        )}
                    >
                        <AdminSoundsTable
                            sounds={sounds}
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                        />
                        {page && (
                            <AdminPager
                                page={page.page}
                                pageSize={page.pageSize}
                                total={page.total}
                                totalLabel={`${page.total} ${page.total > 1 ? "sons" : "son"}`}
                                onChange={setPageNumber}
                            />
                        )}
                    </div>
                    {selected && (
                        <div className="w-full xl:w-80 xl:shrink-0">
                            <AdminSoundPanel
                                key={selected.id}
                                sound={selected}
                                update={update}
                                regenerate={regenerate}
                            />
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

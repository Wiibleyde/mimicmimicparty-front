import { type LobbyPack, packsLabel, unknownPackIds } from "@/lib/lobby/pack-selection";

type LobbySoundPackSummaryProps = {
    packs: LobbyPack[];
    selectedIds: string[];
};

const CATALOGUE_LABEL = "Tout le catalogue";

const LobbySoundPackSummary = ({ packs, selectedIds }: LobbySoundPackSummaryProps) => {
    const hiddenCount = unknownPackIds(packs, selectedIds).length;
    const labels = packs
        .filter((pack) => selectedIds.includes(pack.id))
        .map(({ id, name }) => ({ id, name }));
    if (hiddenCount > 0)
        labels.push({ id: "hidden", name: `${packsLabel(hiddenCount)} de l'hôte` });
    if (labels.length === 0) labels.push({ id: "catalogue", name: CATALOGUE_LABEL });

    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Packs de sons</p>
            <div className="flex flex-wrap items-start gap-2.5">
                {labels.map(({ id, name }) => (
                    <span
                        key={id}
                        className="inline-flex h-9 items-center rounded-base border-2 border-border bg-main px-3 text-sm font-base text-main-foreground shadow-shadow"
                    >
                        {name}
                    </span>
                ))}
            </div>
        </div>
    );
};

export default LobbySoundPackSummary;

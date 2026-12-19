import SectionTitle from "@/components/custom/section-title";
import { type LobbyPack, packsLabel, unknownPackIds } from "@/lib/lobby/pack-selection";

type LobbySoundPackSummaryProps = {
    packs: LobbyPack[];
    selectedIds: string[];
};

const CATALOGUE_LABEL = "Tous les sons";

const LobbySoundPackSummary = ({ packs, selectedIds }: LobbySoundPackSummaryProps) => {
    const hiddenCount = unknownPackIds(packs, selectedIds).length;
    const labels = packs
        .filter((pack) => selectedIds.includes(pack.id))
        .map(({ id, name }) => ({ id, name }));
    if (hiddenCount > 0)
        labels.push({ id: "hidden", name: `${packsLabel(hiddenCount)} de l'hôte` });
    if (labels.length === 0) labels.push({ id: "catalogue", name: CATALOGUE_LABEL });

    return (
        <section className="flex w-full flex-col gap-3">
            <SectionTitle aside="Choisis par l'hôte">Sons de la partie</SectionTitle>
            <div className="flex flex-wrap items-start gap-2.5">
                {labels.map(({ id, name }) => (
                    <span
                        key={id}
                        className="inline-flex h-9 items-center rounded-base border-2 border-border bg-secondary-background px-3 text-sm font-bold text-foreground"
                    >
                        {name}
                    </span>
                ))}
            </div>
        </section>
    );
};

export default LobbySoundPackSummary;

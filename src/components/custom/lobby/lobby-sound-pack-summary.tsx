import type { PublicPack } from "@/lib/api/packs";
import { selectedPackNames } from "@/lib/lobby/pack-selection";

type LobbySoundPackSummaryProps = {
    packs: PublicPack[];
    selectedIds: string[];
};

const CATALOGUE_LABEL = "Tout le catalogue";

const LobbySoundPackSummary = ({ packs, selectedIds }: LobbySoundPackSummaryProps) => {
    const names = selectedPackNames(packs, selectedIds);

    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Packs de sons</p>
            <div className="flex flex-wrap items-start gap-2.5">
                {(names.length > 0 ? names : [CATALOGUE_LABEL]).map((name) => (
                    <span
                        key={name}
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

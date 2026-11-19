import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SOUND_PACKS = [
    { id: "animals", label: "Animaux", disabled: true },
    { id: "machines", label: "Machines", disabled: true },
    { id: "voices", label: "Voix", disabled: true },
    { id: "random", label: "Aléatoire", disabled: false },
] as const;

type SoundPackId = (typeof SOUND_PACKS)[number]["id"];

const LobbySoundPackPanel = () => {
    const [selected, setSelected] = useState<SoundPackId>("random");

    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Pack de sons</p>
            <div className="flex flex-wrap items-center gap-2.5">
                {SOUND_PACKS.map((pack) =>
                    pack.disabled ? (
                        <Badge
                            key={pack.id}
                            className="bg-background text-muted-foreground opacity-50"
                        >
                            {pack.label} · Bientôt
                        </Badge>
                    ) : (
                        <Button
                            key={pack.id}
                            type="button"
                            size="sm"
                            variant={pack.id === selected ? "default" : "neutral"}
                            aria-pressed={pack.id === selected}
                            onClick={() => setSelected(pack.id)}
                        >
                            {pack.label}
                        </Button>
                    ),
                )}
            </div>
        </div>
    );
};

export default LobbySoundPackPanel;

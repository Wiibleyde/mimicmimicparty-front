import { useState } from "react";
import { Button } from "@/components/ui/button";

const SOUND_PACKS = [
    { id: "animals", label: "Animaux" },
    { id: "machines", label: "Machines" },
    { id: "voices", label: "Voix" },
    { id: "random", label: "Aléatoire" },
] as const;

type SoundPackId = (typeof SOUND_PACKS)[number]["id"];

const LobbySoundPackPanel = () => {
    const [selected, setSelected] = useState<SoundPackId>("animals");

    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Pack de sons</p>
            <div className="flex flex-wrap items-start gap-2.5">
                {SOUND_PACKS.map((pack) => (
                    <Button
                        key={pack.id}
                        type="button"
                        size="sm"
                        variant={pack.id === selected ? "default" : "neutral"}
                        onClick={() => setSelected(pack.id)}
                    >
                        {pack.label}
                    </Button>
                ))}
            </div>
        </div>
    );
};

export default LobbySoundPackPanel;

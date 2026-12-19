import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type LobbyRecordingNoticeProps = {
    keepTakes: boolean;
    onChange: (keepTakes: boolean) => void;
};

const LobbyRecordingNotice = ({ keepTakes, onChange }: LobbyRecordingNoticeProps) => {
    const checkboxId = useId();
    const noticeId = useId();
    return (
        <div className="flex w-full flex-col gap-2.5 rounded-base border-2 border-border bg-secondary-background p-4">
            <p id={noticeId} className="text-sm text-muted-foreground">
                Tes imitations sont enregistrées pour être réécoutées par la salle, puis supprimées
                à la fin de la manche. Si tu es d'accord, tes meilleures imitations sont gardées en
                mémoire pour le replay de fin de partie, et visibles par les joueurs de la salle.
                Elles sont supprimées au retour au lobby, à ton départ ou à la fermeture de la
                salle. Sans ton accord, rien n'est gardé. Une imitation signalée est gardée pour la
                modération.
            </p>
            <div className="flex items-center gap-2.5">
                <Checkbox
                    id={checkboxId}
                    checked={keepTakes}
                    onCheckedChange={onChange}
                    aria-describedby={noticeId}
                />
                <Label htmlFor={checkboxId} className="cursor-pointer text-sm font-medium">
                    Garder mes meilleures imitations pour le replay
                </Label>
            </div>
        </div>
    );
};

export default LobbyRecordingNotice;

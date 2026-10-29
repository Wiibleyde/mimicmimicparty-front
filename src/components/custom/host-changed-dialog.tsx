import { PLAYER_COLORS, type PlayerColorId } from "@/components/custom/color-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const colorClassName = (color: PlayerColorId) =>
    PLAYER_COLORS.find((c) => c.id === color)?.className ?? "bg-chart-1";

type HostChangedDialogProps = {
    previousHostNickname: string;
    newHostNickname: string;
    newHostColor: PlayerColorId;
    onAcknowledge: () => void;
};

const HostChangedDialog = ({
    previousHostNickname,
    newHostNickname,
    newHostColor,
    onAcknowledge,
}: HostChangedDialogProps) => {
    return (
        <Dialog open onOpenChange={(open) => !open && onAcknowledge()}>
            <DialogContent
                className="max-w-115 gap-4 bg-secondary-background p-7"
                showCloseButton={false}
            >
                <Badge className="w-fit bg-chart-2 text-main-foreground">Changement d'hôte</Badge>
                <DialogTitle className="font-grotesque text-3xl font-bold tracking-[-0.16px] text-foreground">
                    {previousHostNickname} a quitté la salle
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground">
                    {newHostNickname} devient l'hôte et reprend le choix du mode et le lancement de
                    la partie. Personne d'autre n'est parti.
                </DialogDescription>
                <div className="flex w-full items-center gap-2.5">
                    <div
                        className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-border font-bold text-foreground",
                            colorClassName(newHostColor),
                        )}
                    >
                        {newHostNickname.charAt(0).toUpperCase()}
                    </div>
                    <p className="font-bold text-foreground">{newHostNickname}</p>
                    <Badge className="bg-chart-2 text-main-foreground">Nouvel hôte</Badge>
                </div>
                <Button
                    type="button"
                    size="lg"
                    className="w-full text-base"
                    onClick={onAcknowledge}
                >
                    Compris
                </Button>
            </DialogContent>
        </Dialog>
    );
};

export default HostChangedDialog;

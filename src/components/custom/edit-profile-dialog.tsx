import { useEffect, useId, useState } from "react";
import ColorPicker, { type PlayerColorId } from "@/components/custom/color-picker";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PSEUDO_MAX_LENGTH = 16;

type EditProfileDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    nickname: string;
    color: PlayerColorId;
    onSave: (nickname: string, color: PlayerColorId) => void;
};

const EditProfileDialog = ({
    open,
    onOpenChange,
    nickname,
    color,
    onSave,
}: EditProfileDialogProps) => {
    const colorLabelId = useId();
    const [draftNickname, setDraftNickname] = useState(nickname);
    const [draftColor, setDraftColor] = useState(color);

    useEffect(() => {
        if (open) {
            setDraftNickname(nickname);
            setDraftColor(color);
        }
    }, [open, nickname, color]);

    const trimmedNickname = draftNickname.trim();
    const canSave = trimmedNickname.length > 0;

    const handleSave = () => {
        if (!canSave) return;
        onSave(trimmedNickname, draftColor);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Ton profil</DialogTitle>
                    <DialogDescription>
                        Visible par les autres joueurs de la salle.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="edit-pseudo" className="font-sans text-base font-bold">
                        Ton pseudo
                    </Label>
                    <Input
                        id="edit-pseudo"
                        value={draftNickname}
                        onChange={(event) => setDraftNickname(event.target.value)}
                        placeholder="Ton pseudo"
                        maxLength={PSEUDO_MAX_LENGTH}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <span id={colorLabelId} className="font-sans text-base font-bold">
                        Ta couleur
                    </span>
                    <ColorPicker
                        value={draftColor}
                        onChange={setDraftColor}
                        initial={trimmedNickname.charAt(0).toUpperCase()}
                        aria-labelledby={colorLabelId}
                    />
                </div>

                <DialogFooter>
                    <Button type="button" onClick={handleSave} disabled={!canSave}>
                        Enregistrer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default EditProfileDialog;

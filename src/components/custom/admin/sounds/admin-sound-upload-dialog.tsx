import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import SoundDropzone from "@/components/custom/sound-dropzone";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { useSoundUploadForm } from "@/hooks/admin/use-sound-upload-form";

type AdminSoundUploadDialogProps = {
    open: boolean;
    upload: ReturnType<typeof useAdminSounds>["upload"];
    onClose: () => void;
};

const UploadForm = ({ upload, onClose }: Omit<AdminSoundUploadDialogProps, "open">) => {
    const form = useSoundUploadForm(upload, onClose);

    return (
        <form onSubmit={form.submit} className="flex flex-col gap-3">
            <SoundDropzone file={form.file} onFile={form.chooseFile} />
            <Label className={adminLabelClassName}>
                Nom
                <Input
                    className="mt-1"
                    value={form.name}
                    onChange={(event) => form.setName(event.target.value)}
                />
            </Label>
            <Label className={adminLabelClassName}>
                Alias
                <Input
                    className="mt-1"
                    placeholder="Séparés par des virgules"
                    value={form.aliases}
                    onChange={(event) => form.setAliases(event.target.value)}
                />
            </Label>
            <Label className={adminLabelClassName}>
                Catégorie
                <Input
                    className="mt-1"
                    value={form.category}
                    onChange={(event) => form.setCategory(event.target.value)}
                />
            </Label>
            {form.errorMessage && (
                <p role="alert" className="text-sm text-red-600">
                    {form.errorMessage}
                </p>
            )}
            <Button type="submit" disabled={!form.canSubmit}>
                {upload.isPending ? "Analyse du son en cours..." : "Ajouter le son"}
            </Button>
        </form>
    );
};

const AdminSoundUploadDialog = ({ open, upload, onClose }: AdminSoundUploadDialogProps) => (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Ajouter un son</DialogTitle>
                <DialogDescription>
                    Les features de scoring sont générées à l'envoi.
                </DialogDescription>
            </DialogHeader>
            <UploadForm upload={upload} onClose={onClose} />
        </DialogContent>
    </Dialog>
);

export default AdminSoundUploadDialog;

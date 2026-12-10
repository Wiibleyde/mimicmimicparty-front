import { type DragEvent, useId, useState } from "react";
import { Label } from "@/components/ui/label";
import { SOUND_FILE_ACCEPT } from "@/lib/admin/sound-upload";
import { cn } from "@/lib/utils";

type AdminSoundDropzoneProps = {
    file: File | null;
    onFile: (file: File) => void;
};

const AdminSoundDropzone = ({ file, onFile }: AdminSoundDropzoneProps) => {
    const inputId = useId();
    const [dragging, setDragging] = useState(false);
    const drop = (event: DragEvent) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (dropped) onFile(dropped);
    };

    return (
        <Label
            htmlFor={inputId}
            onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={drop}
            className={cn(
                "flex cursor-pointer flex-col items-center gap-1 rounded-base border-2 border-dashed border-border bg-background p-6 text-center text-sm",
                dragging && "bg-chart-2",
            )}
        >
            <span className="font-bold">{file ? file.name : "Dépose un fichier audio ici"}</span>
            <span className="text-muted-foreground">
                {file
                    ? "Clique pour en choisir un autre"
                    : "ou clique pour parcourir (MP3, WAV, OGG, FLAC)"}
            </span>
            <input
                id={inputId}
                type="file"
                accept={SOUND_FILE_ACCEPT}
                className="sr-only"
                onChange={(event) => {
                    const chosen = event.target.files?.[0];
                    if (chosen) onFile(chosen);
                }}
            />
        </Label>
    );
};

export default AdminSoundDropzone;

import { type FormEvent, useState } from "react";
import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { parseAliases } from "@/lib/admin/sound-form";
import { nameFromFile, soundFileError } from "@/lib/admin/sound-upload";

type Upload = ReturnType<typeof useAdminSounds>["upload"];

export function useSoundUploadForm(upload: Upload, onUploaded: () => void) {
    const [file, setFile] = useState<File | null>(null);
    const [name, setName] = useState("");
    const [aliases, setAliases] = useState("");
    const [category, setCategory] = useState("");
    const [fileError, setFileError] = useState<string | null>(null);

    const chooseFile = (chosen: File) => {
        const error = soundFileError(chosen);
        setFileError(error);
        if (error) return;
        setFile(chosen);
        if (!name) setName(nameFromFile(chosen));
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!file) return;
        upload.mutate(
            { file, name: name.trim(), aliases: parseAliases(aliases), category: category.trim() },
            { onSuccess: onUploaded },
        );
    };

    return {
        file,
        name,
        aliases,
        category,
        setName,
        setAliases,
        setCategory,
        chooseFile,
        submit,
        canSubmit: file !== null && name.trim() !== "" && !upload.isPending,
        errorMessage: fileError ?? (upload.isError ? upload.error.message : null),
    };
}

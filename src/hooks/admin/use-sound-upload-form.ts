import { type FormEvent, useState } from "react";
import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import { useSoundFileField } from "@/hooks/audio/use-sound-file-field";
import { parseAliases } from "@/lib/admin/sound-form";
import { canSubmitSound, nameFromFile } from "@/lib/audio/sound-file";

type Upload = ReturnType<typeof useAdminSounds>["upload"];

export function useSoundUploadForm(upload: Upload, onUploaded: () => void) {
    const [name, setName] = useState("");
    const [aliases, setAliases] = useState("");
    const [category, setCategory] = useState("");
    const {
        file,
        error: fileError,
        choose: chooseFile,
    } = useSoundFileField((chosen) => {
        if (!name) setName(nameFromFile(chosen));
    });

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
        canSubmit: canSubmitSound({ file, name }) && !upload.isPending,
        errorMessage: fileError ?? (upload.isError ? upload.error.message : null),
    };
}

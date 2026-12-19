import { type FormEvent, useState } from "react";
import { useSoundFileField } from "@/hooks/audio/use-sound-file-field";
import { canSubmitSound, nameFromFile } from "@/lib/audio/sound-file";
import { type AddToPack, useUploadPersonalSound } from "./use-personal-sounds";

export function usePersonalSoundForm(addToPack: AddToPack) {
    const upload = useUploadPersonalSound(addToPack);
    const [name, setName] = useState("");
    const { file, error, choose, reset } = useSoundFileField((chosen) => {
        upload.reset();
        if (!name) setName(nameFromFile(chosen));
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!file) return;
        upload.mutate(
            { file, name: name.trim() },
            {
                onSuccess: () => {
                    reset();
                    setName("");
                },
            },
        );
    };

    return {
        file,
        name,
        setName,
        choose,
        submit,
        sending: upload.isPending,
        canSubmit: canSubmitSound({ file, name }) && !upload.isPending,
        errorMessage: error ?? upload.error?.message,
    };
}

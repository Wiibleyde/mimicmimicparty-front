import { type FormEvent, useState } from "react";
import { useSoundFileField } from "@/hooks/audio/use-sound-file-field";
import { canSubmitSound, nameFromFile } from "@/lib/audio/sound-file";
import { useSubmitSound } from "./use-my-submissions";

export function useProposalForm() {
    const submission = useSubmitSound();
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [source, setSource] = useState("");
    const fileField = useSoundFileField((chosen) => {
        submission.reset();
        if (!name) setName(nameFromFile(chosen));
    });
    const { file } = fileField;

    const reset = () => {
        fileField.reset();
        setName("");
        setCategory("");
        setSource("");
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!file) return;
        submission.mutate(
            { file, name: name.trim(), category: category.trim(), source: source.trim() },
            { onSuccess: reset },
        );
    };

    return {
        file,
        name,
        category,
        source,
        setName,
        setCategory,
        setSource,
        chooseFile: fileField.choose,
        submit,
        sent: submission.isSuccess,
        sending: submission.isPending,
        canSubmit: canSubmitSound({ file, name }) && !submission.isPending,
        errorMessage: fileField.error ?? (submission.isError ? submission.error.message : null),
    };
}

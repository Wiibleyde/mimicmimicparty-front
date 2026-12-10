import { type FormEvent, useState } from "react";
import { nameFromFile, soundFileError } from "@/lib/audio/sound-file";
import { canSubmitProposal } from "@/lib/submissions/proposal-form";
import { useSubmitSound } from "./use-my-submissions";

export function useProposalForm() {
    const submission = useSubmitSound();
    const [file, setFile] = useState<File | null>(null);
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [source, setSource] = useState("");
    const [fileError, setFileError] = useState<string | null>(null);

    const chooseFile = (chosen: File) => {
        const error = soundFileError(chosen);
        setFileError(error);
        if (error) return;
        submission.reset();
        setFile(chosen);
        if (!name) setName(nameFromFile(chosen));
    };

    const reset = () => {
        setFile(null);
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
        chooseFile,
        submit,
        sent: submission.isSuccess,
        sending: submission.isPending,
        canSubmit: canSubmitProposal({ file, name }) && !submission.isPending,
        errorMessage: fileError ?? (submission.isError ? submission.error.message : null),
    };
}

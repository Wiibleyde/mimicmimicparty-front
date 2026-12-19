import AudioPlayer from "@/components/custom/audio-player";
import FormErrorBanner from "@/components/custom/form-error-banner";
import SoundDropzone from "@/components/custom/sound-dropzone";
import TextField from "@/components/custom/text-field";
import { Button } from "@/components/ui/button";
import { useObjectUrl } from "@/hooks/audio/use-object-url";
import { useProposalForm } from "@/hooks/submissions/use-proposal-form";
import { PROPOSAL_SOURCE_MAX_LENGTH } from "@/lib/submissions/proposal-form";
import {
    SUBMISSION_CATEGORY_MAX_LENGTH,
    SUBMISSION_NAME_MAX_LENGTH,
} from "@/lib/submissions/submission-limits";

const ProposalForm = () => {
    const form = useProposalForm();
    const previewUrl = useObjectUrl(form.file);

    return (
        <form onSubmit={form.submit} className="flex flex-col gap-4">
            <SoundDropzone file={form.file} onFile={form.chooseFile} />
            {previewUrl && <AudioPlayer src={previewUrl} label="Aperçu du son proposé" />}
            <TextField
                label="Nom du son"
                value={form.name}
                onChange={form.setName}
                maxLength={SUBMISSION_NAME_MAX_LENGTH}
                required
            />
            <TextField
                label="Catégorie (facultatif)"
                value={form.category}
                onChange={form.setCategory}
                maxLength={SUBMISSION_CATEGORY_MAX_LENGTH}
            />
            <TextField
                label="Lien d'origine YouTube ou SoundCloud, ou origine (facultatif)"
                value={form.source}
                onChange={form.setSource}
                maxLength={PROPOSAL_SOURCE_MAX_LENGTH}
            />
            {form.errorMessage && (
                <FormErrorBanner title="Envoi impossible" description={form.errorMessage} />
            )}
            {form.sent && (
                <p role="status" className="font-bold">
                    Proposition envoyée, un modérateur va l'écouter.
                </p>
            )}
            <Button type="submit" disabled={!form.canSubmit}>
                {form.sending ? "Envoi en cours..." : "Proposer ce son"}
            </Button>
        </form>
    );
};

export default ProposalForm;

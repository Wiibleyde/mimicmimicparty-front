import AudioPlayer from "@/components/custom/audio-player";
import FormErrorBanner from "@/components/custom/form-error-banner";
import SoundDropzone from "@/components/custom/sound-dropzone";
import TextField from "@/components/custom/text-field";
import { Button } from "@/components/ui/button";
import { useObjectUrl } from "@/hooks/audio/use-object-url";
import { usePersonalSoundForm } from "@/hooks/packs/use-personal-sound-form";
import type { AddToPack } from "@/hooks/packs/use-personal-sounds";
import { SUBMISSION_NAME_MAX_LENGTH } from "@/lib/submissions/submission-limits";

const PersonalSoundForm = ({ addToPack }: { addToPack: AddToPack }) => {
    const form = usePersonalSoundForm(addToPack);
    const previewUrl = useObjectUrl(form.file);

    return (
        <form
            onSubmit={form.submit}
            aria-label="Envoyer un nouveau son"
            className="flex flex-col gap-3"
        >
            <h3 className="font-bold">Envoyer un nouveau son (15 s maximum)</h3>
            <SoundDropzone file={form.file} onFile={form.choose} />
            {previewUrl && <AudioPlayer src={previewUrl} label="Aperçu du son à envoyer" />}
            <TextField
                label="Nom du son"
                value={form.name}
                onChange={form.setName}
                maxLength={SUBMISSION_NAME_MAX_LENGTH}
                required
            />
            {form.errorMessage && (
                <div role="alert">
                    <FormErrorBanner title="Envoi impossible" description={form.errorMessage} />
                </div>
            )}
            <Button type="submit" disabled={!form.canSubmit}>
                {form.sending ? "Envoi en cours..." : "Envoyer et ajouter au pack"}
            </Button>
        </form>
    );
};

export default PersonalSoundForm;

import { useId, useRef, useState } from "react";
import AccountAvatar from "@/components/custom/auth/account-avatar";
import { Button } from "@/components/ui/button";
import { useObjectUrl } from "@/hooks/audio/use-object-url";
import type { useProfileActions } from "@/hooks/profile/use-profile";
import type { Account } from "@/lib/api/auth";
import { AVATAR_FILE_ACCEPT, avatarFileError } from "@/lib/profile/avatar-file";

type ProfileAvatarEditorProps = {
    account: Account;
    upload: ReturnType<typeof useProfileActions>["upload"];
    remove: ReturnType<typeof useProfileActions>["remove"];
};

const ProfileAvatarEditor = ({ account, upload, remove }: ProfileAvatarEditorProps) => {
    const inputId = useId();
    const input = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const previewUrl = useObjectUrl(file);
    const error =
        fileError ??
        (upload.isError ? upload.error.message : null) ??
        (remove.isError ? remove.error.message : null);

    const choose = (chosen: File | undefined) => {
        if (!chosen) return;
        const invalid = avatarFileError(chosen);
        setFileError(invalid);
        setFile(invalid ? null : chosen);
        upload.reset();
        remove.reset();
    };

    const reset = () => {
        setFile(null);
        if (input.current) input.current.value = "";
    };

    return (
        <section aria-labelledby={`${inputId}-title`} className="flex flex-col gap-3">
            <h2 id={`${inputId}-title`} className="font-bold">
                Photo
            </h2>
            <div className="flex flex-wrap items-center gap-4">
                {previewUrl ? (
                    <img
                        src={previewUrl}
                        alt="Aperçu de ton nouvel avatar"
                        className="size-24 rounded-full border-2 border-border object-cover"
                    />
                ) : (
                    <AccountAvatar account={account} size="lg" className="size-24" />
                )}
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        variant="neutral"
                        className="h-12 md:h-10"
                        onClick={() => input.current?.click()}
                    >
                        {account.avatarUrl ? "Remplacer la photo" : "Choisir une photo"}
                    </Button>
                    {file && (
                        <>
                            <Button
                                type="button"
                                className="h-12 md:h-10"
                                disabled={upload.isPending}
                                onClick={() => upload.mutate(file, { onSuccess: reset })}
                            >
                                {upload.isPending ? "Envoi en cours..." : "Envoyer"}
                            </Button>
                            <Button
                                type="button"
                                variant="neutral"
                                className="h-12 md:h-10"
                                onClick={reset}
                            >
                                Annuler
                            </Button>
                        </>
                    )}
                    {account.avatarUrl && !file && (
                        <Button
                            type="button"
                            variant="neutral"
                            className="h-12 md:h-10"
                            disabled={remove.isPending}
                            onClick={() => remove.mutate()}
                        >
                            Supprimer la photo
                        </Button>
                    )}
                </div>
                <input
                    ref={input}
                    id={inputId}
                    type="file"
                    accept={AVATAR_FILE_ACCEPT}
                    aria-label="Fichier de la photo de profil"
                    className="sr-only"
                    tabIndex={-1}
                    onChange={(event) => choose(event.target.files?.[0])}
                />
            </div>
            <p className="text-sm text-muted-foreground">PNG, JPEG ou WebP, 2 Mio au plus.</p>
            <p role={error ? "alert" : "status"} className="text-sm text-main">
                {error}
            </p>
        </section>
    );
};

export default ProfileAvatarEditor;

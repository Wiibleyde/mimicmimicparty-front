import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FriendActions } from "@/hooks/friends/use-friends";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

const FriendAddForm = ({ send }: { send: FriendActions["send"] }) => {
    const fieldId = useId();
    const [pseudo, setPseudo] = useState("");
    const [confirmedPseudo, setConfirmedPseudo] = useState<string | null>(null);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const trimmed = pseudo.trim();
        if (!trimmed) return;
        send.mutate(trimmed, {
            onSuccess: () => {
                setPseudo("");
                setConfirmedPseudo(trimmed);
            },
            onError: () => setConfirmedPseudo(null),
        });
    };

    return (
        <form onSubmit={submit} className="flex w-full flex-col gap-1.5">
            <div className="flex w-full gap-3">
                <Input
                    id={fieldId}
                    maxLength={PSEUDO_MAX_LENGTH}
                    aria-label="Pseudo du joueur à ajouter"
                    placeholder="Ajouter un ami par son pseudo"
                    value={pseudo}
                    onChange={(event) => setPseudo(event.target.value)}
                    aria-invalid={send.isError || undefined}
                    aria-describedby={`${fieldId}-status`}
                    className="h-12 min-w-0 flex-1 text-base md:h-10"
                />
                <Button type="submit" className="h-12 md:h-10" disabled={send.isPending}>
                    Ajouter
                </Button>
            </div>
            <p
                id={`${fieldId}-status`}
                role={send.isError ? "alert" : "status"}
                className={send.isError ? "text-sm text-main" : "text-sm text-muted-foreground"}
            >
                {send.isError && send.error.message}
                {!send.isError &&
                    confirmedPseudo &&
                    `Demande envoyée à ${confirmedPseudo}, ou ami ajouté si elle t'avait déjà écrit.`}
            </p>
        </form>
    );
};

export default FriendAddForm;

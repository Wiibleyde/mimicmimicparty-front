import ConfirmButton from "@/components/custom/confirm-button";
import CopyButton from "@/components/custom/copy-button";
import { Button } from "@/components/ui/button";
import type { PersonalPackActions } from "@/hooks/packs/use-personal-packs";
import type { PersonalPack } from "@/lib/api/personal-packs";

type PackSharePanelProps = {
    pack: PersonalPack;
    actions: Pick<PersonalPackActions, "setVisibility" | "createCode" | "revokeCode">;
};

const PackSharePanel = ({ pack, actions }: PackSharePanelProps) => {
    const sharedWithFriends = pack.visibility === "FRIENDS";
    const codeBusy = actions.createCode.isPending || actions.revokeCode.isPending;

    return (
        <fieldset className="flex flex-col items-start gap-3">
            <legend className="mb-2 font-bold">Partage</legend>
            <Button
                size="sm"
                variant={sharedWithFriends ? "default" : "neutral"}
                aria-pressed={sharedWithFriends}
                disabled={actions.setVisibility.isPending}
                onClick={() =>
                    actions.setVisibility.mutate(sharedWithFriends ? "PRIVATE" : "FRIENDS")
                }
            >
                Partager avec tous mes amis
            </Button>
            {pack.shareCode ? (
                <>
                    <div className="flex flex-wrap items-center gap-2">
                        <span>
                            Code : <strong className="font-mono">{pack.shareCode}</strong>
                        </span>
                        <CopyButton value={pack.shareCode} label="Copier le code" />
                        <Button
                            size="xs"
                            variant="neutral"
                            disabled={codeBusy}
                            onClick={() => actions.createCode.mutate()}
                        >
                            Changer le code
                        </Button>
                        <ConfirmButton
                            label="Révoquer"
                            target="le code"
                            disabled={codeBusy}
                            onConfirm={() => actions.revokeCode.mutate()}
                        />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Changer le code garde l'accès des joueurs qui l'ont déjà saisi, le révoquer
                        le leur retire.
                    </p>
                </>
            ) : (
                <Button
                    size="sm"
                    variant="neutral"
                    disabled={codeBusy}
                    onClick={() => actions.createCode.mutate()}
                >
                    Créer un code de partage
                </Button>
            )}
        </fieldset>
    );
};

export default PackSharePanel;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FriendActions } from "@/hooks/friends/use-friends";
import type { FriendView } from "@/lib/api/friends";
import FriendRow from "./friend-row";

type FriendMemberRowProps = {
    friend: FriendView & { online: boolean };
    actions: Pick<FriendActions, "remove" | "block">;
};

const FriendMemberRow = ({ friend, actions }: FriendMemberRowProps) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [confirmingBlock, setConfirmingBlock] = useState(false);
    const busy = actions.remove.isPending || actions.block.isPending;

    return (
        <FriendRow
            friend={friend}
            online={friend.online}
            dimmed={!friend.online}
            subtitle={friend.online ? "En ligne" : "Hors ligne"}
        >
            {menuOpen && (
                <>
                    <Button
                        variant="neutral"
                        size="xs"
                        aria-label={`Retirer ${friend.pseudo}`}
                        disabled={busy}
                        onClick={() => actions.remove.mutate(friend.userId)}
                    >
                        Retirer
                    </Button>
                    {confirmingBlock ? (
                        <>
                            <Button
                                size="xs"
                                aria-label={`Confirmer le blocage de ${friend.pseudo}`}
                                disabled={busy}
                                onClick={() => actions.block.mutate(friend.userId)}
                            >
                                Confirmer
                            </Button>
                            <Button
                                variant="neutral"
                                size="xs"
                                disabled={busy}
                                onClick={() => setConfirmingBlock(false)}
                            >
                                Annuler
                            </Button>
                        </>
                    ) : (
                        <Button
                            size="xs"
                            aria-label={`Bloquer ${friend.pseudo}`}
                            disabled={busy}
                            onClick={() => setConfirmingBlock(true)}
                        >
                            Bloquer
                        </Button>
                    )}
                </>
            )}
            <Button
                variant="neutral"
                size="icon-xs"
                aria-label={`Actions pour ${friend.pseudo}`}
                aria-expanded={menuOpen}
                onClick={() => {
                    setMenuOpen((open) => !open);
                    setConfirmingBlock(false);
                }}
            >
                ···
            </Button>
        </FriendRow>
    );
};

export default FriendMemberRow;

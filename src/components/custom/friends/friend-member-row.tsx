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
                        onClick={() => actions.remove.mutate(friend.userId)}
                    >
                        Retirer
                    </Button>
                    <Button
                        size="xs"
                        aria-label={`Bloquer ${friend.pseudo}`}
                        onClick={() => actions.block.mutate(friend.userId)}
                    >
                        Bloquer
                    </Button>
                </>
            )}
            <Button
                variant="neutral"
                size="icon-xs"
                aria-label={`Actions pour ${friend.pseudo}`}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
            >
                ···
            </Button>
        </FriendRow>
    );
};

export default FriendMemberRow;

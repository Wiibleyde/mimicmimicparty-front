import { Button } from "@/components/ui/button";
import type { FriendActions } from "@/hooks/friends/use-friends";
import type { FriendList } from "@/lib/api/friends";
import FriendRow from "./friend-row";

type FriendRequestsListProps = {
    list: FriendList;
    actions: Pick<FriendActions, "accept" | "decline">;
};

const FriendRequestsList = ({ list, actions }: FriendRequestsListProps) => {
    const busy = actions.accept.isPending || actions.decline.isPending;

    return (
        <>
            {list.incoming.map((friend) => (
                <FriendRow key={friend.userId} friend={friend} subtitle="Veut devenir ton ami">
                    <Button
                        size="xs"
                        disabled={busy}
                        aria-label={`Accepter ${friend.pseudo}`}
                        onClick={() => actions.accept.mutate(friend.userId)}
                    >
                        Accepter
                    </Button>
                    <Button
                        variant="neutral"
                        size="xs"
                        disabled={busy}
                        aria-label={`Refuser ${friend.pseudo}`}
                        onClick={() => actions.decline.mutate(friend.userId)}
                    >
                        Refuser
                    </Button>
                </FriendRow>
            ))}
            {list.outgoing.map((friend) => (
                <FriendRow key={friend.userId} friend={friend} subtitle="Demande envoyée">
                    <Button
                        variant="neutral"
                        size="xs"
                        disabled={busy}
                        aria-label={`Annuler la demande à ${friend.pseudo}`}
                        onClick={() => actions.decline.mutate(friend.userId)}
                    >
                        Annuler
                    </Button>
                </FriendRow>
            ))}
        </>
    );
};

export default FriendRequestsList;

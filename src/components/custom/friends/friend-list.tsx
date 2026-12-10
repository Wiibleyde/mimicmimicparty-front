import { Button } from "@/components/ui/button";
import type { FriendActions } from "@/hooks/friends/use-friends";
import type { FriendList as FriendListData } from "@/lib/api/friends";
import { countFriendTab, type FriendTab } from "@/lib/friends/friend-tabs";
import FriendMemberRow from "./friend-member-row";
import FriendRequestsList from "./friend-requests-list";
import FriendRow from "./friend-row";

const EMPTY_MESSAGES: Record<FriendTab, string> = {
    online: "Aucun ami en ligne pour le moment.",
    all: "Tu n'as pas encore d'amis. Ajoute-en par leur pseudo.",
    requests: "Aucune demande en attente.",
    blocked: "Tu n'as bloqué personne.",
};

type FriendListProps = {
    list: FriendListData;
    tab: FriendTab;
    actions: FriendActions;
};

const FriendList = ({ list, tab, actions }: FriendListProps) => {
    if (countFriendTab(list, tab) === 0) {
        return <p className="text-muted-foreground">{EMPTY_MESSAGES[tab]}</p>;
    }

    const friends =
        tab === "online" ? list.friends.filter((friend) => friend.online) : list.friends;

    return (
        <ul className="flex flex-col gap-3">
            {(tab === "online" || tab === "all") &&
                friends.map((friend) => (
                    <FriendMemberRow key={friend.userId} friend={friend} actions={actions} />
                ))}
            {tab === "requests" && <FriendRequestsList list={list} actions={actions} />}
            {tab === "blocked" &&
                list.blocked.map((friend) => (
                    <FriendRow key={friend.userId} friend={friend} subtitle="Bloqué">
                        <Button
                            variant="neutral"
                            size="xs"
                            disabled={actions.unblock.isPending}
                            aria-label={`Débloquer ${friend.pseudo}`}
                            onClick={() => actions.unblock.mutate(friend.userId)}
                        >
                            Débloquer
                        </Button>
                    </FriendRow>
                ))}
        </ul>
    );
};

export default FriendList;

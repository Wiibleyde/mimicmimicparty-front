import { Button } from "@/components/ui/button";
import type { FriendList } from "@/lib/api/friends";
import { countFriendTab, FRIEND_TABS, type FriendTab } from "@/lib/friends/friend-tabs";

type FriendTabsBarProps = {
    list: FriendList;
    selected: FriendTab;
    onSelect: (tab: FriendTab) => void;
};

const FriendTabsBar = ({ list, selected, onSelect }: FriendTabsBarProps) => (
    <fieldset className="m-0 flex min-w-0 flex-wrap gap-3 border-0 p-0">
        <legend className="sr-only">Filtrer la liste</legend>
        {FRIEND_TABS.map((tab) => (
            <Button
                key={tab.id}
                size="xs"
                variant={tab.id === selected ? "default" : "neutral"}
                aria-pressed={tab.id === selected}
                onClick={() => onSelect(tab.id)}
            >
                {tab.label} · {countFriendTab(list, tab.id)}
            </Button>
        ))}
    </fieldset>
);

export default FriendTabsBar;

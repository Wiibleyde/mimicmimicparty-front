import { Link } from "@tanstack/react-router";
import { useState } from "react";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import PageLayout from "@/components/custom/page-layout";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { useFriendActions, useFriends } from "@/hooks/friends/use-friends";
import { DEFAULT_FRIEND_TAB, type FriendTab } from "@/lib/friends/friend-tabs";
import { paths } from "@/lib/paths";
import FriendAddForm from "./friend-add-form";
import FriendList from "./friend-list";
import FriendTabsBar from "./friend-tabs-bar";

const FriendsContent = () => {
    const { data: list, isPending, error } = useFriends();
    const actions = useFriendActions();
    const [tab, setTab] = useState<FriendTab>(DEFAULT_FRIEND_TAB);

    return (
        <>
            <FriendAddForm send={actions.send} />
            {error && (
                <p role="alert" className="text-sm text-main">
                    {error.message}
                </p>
            )}
            {isPending && <p className="text-muted-foreground">Chargement...</p>}
            {list && (
                <>
                    <FriendTabsBar list={list} selected={tab} onSelect={setTab} />
                    <FriendList list={list} tab={tab} actions={actions} />
                </>
            )}
        </>
    );
};

const FriendsPage = () => {
    const { account, loading } = useAuth();

    return (
        <PageLayout
            className="flex w-full max-w-3xl flex-col gap-5"
            headerButtons={[<AccountHeaderButton key="account" />]}
        >
            <PageTitle>Amis</PageTitle>
            {!loading && !account && (
                <div className="flex flex-col items-start gap-4">
                    <p className="text-muted-foreground">
                        Connecte-toi pour retrouver tes amis et en ajouter.
                    </p>
                    <Button nativeButton={false} render={<Link to={paths.login} />}>
                        Se connecter
                    </Button>
                </div>
            )}
            {account && <FriendsContent />}
        </PageLayout>
    );
};

export default FriendsPage;

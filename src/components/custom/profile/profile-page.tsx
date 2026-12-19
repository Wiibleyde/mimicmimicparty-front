import { Link } from "@tanstack/react-router";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import PageLayout from "@/components/custom/page-layout";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { useProfileActions } from "@/hooks/profile/use-profile";
import { paths } from "@/lib/paths";
import ProfileAvatarEditor from "./profile-avatar-editor";
import ProfilePseudoForm from "./profile-pseudo-form";

const ProfileContent = () => {
    const { account } = useAuth();
    const actions = useProfileActions();
    if (!account) return null;

    return (
        <>
            <ProfilePseudoForm pseudo={account.pseudo} mutation={actions.pseudo} />
            <ProfileAvatarEditor
                account={account}
                upload={actions.upload}
                remove={actions.remove}
            />
        </>
    );
};

const ProfilePage = () => {
    const { account, loading } = useAuth();

    return (
        <PageLayout
            className="flex w-full max-w-xl flex-col gap-6"
            headerButtons={[<AccountHeaderButton key="account" />]}
        >
            <PageTitle>Mon profil</PageTitle>
            {!loading && !account && (
                <div className="flex flex-col items-start gap-4">
                    <p>Connecte-toi pour modifier ton pseudo et ta photo.</p>
                    <Button nativeButton={false} render={<Link to={paths.login} />}>
                        Se connecter
                    </Button>
                </div>
            )}
            {account && <ProfileContent />}
        </PageLayout>
    );
};

export default ProfilePage;

import { Link } from "@tanstack/react-router";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import PageLayout from "@/components/custom/page-layout";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { paths } from "@/lib/paths";
import MySubmissionsList from "./my-submissions-list";
import ProposalForm from "./proposal-form";

const SubmissionsPage = () => {
    const { account, loading } = useAuth();

    return (
        <PageLayout
            className="flex w-full max-w-2xl flex-1 flex-col gap-6"
            headerButtons={[<AccountHeaderButton key="account" />]}
        >
            <PageTitle>Proposer un son</PageTitle>
            {loading ? null : account ? (
                <>
                    <ProposalForm />
                    <h2 className="font-grotesque text-2xl font-bold">Mes propositions</h2>
                    <MySubmissionsList />
                </>
            ) : (
                <div className="flex flex-col items-start gap-4">
                    <p>Connecte-toi pour proposer un son à la bibliothèque.</p>
                    <Button nativeButton={false} render={<Link to={paths.login} />}>
                        Se connecter
                    </Button>
                </div>
            )}
        </PageLayout>
    );
};

export default SubmissionsPage;

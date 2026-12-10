import { useAuth } from "@/hooks/auth/use-auth";
import { useInvitationToasts } from "@/hooks/invitations/use-invitation-toasts";

const InvitationToasts = ({ pseudo }: { pseudo: string }) => {
    useInvitationToasts(pseudo);
    return null;
};

const InvitationListener = () => {
    const { account } = useAuth();
    return account ? <InvitationToasts key={account.id} pseudo={account.pseudo} /> : null;
};

export default InvitationListener;

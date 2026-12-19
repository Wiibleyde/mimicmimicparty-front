import { useId } from "react";
import CopyButton from "@/components/custom/copy-button";
import { Input } from "@/components/ui/input";

type LobbyInvitePanelProps = {
    roomCode: string;
    inviteLink: string;
};

const LobbyInvitePanel = ({ roomCode, inviteLink }: LobbyInvitePanelProps) => {
    const inviteLinkId = useId();

    return (
        <div className="flex w-full shrink-0 flex-col gap-3.5 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow lg:w-85">
            <p className="font-grotesque text-2xl font-bold text-foreground">Inviter des amis</p>
            <p className="text-center font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                Code de la salle
            </p>
            <p className="text-center font-grotesque text-5xl font-bold tracking-[-0.48px] text-foreground">
                {roomCode}
            </p>
            <label
                htmlFor={inviteLinkId}
                className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground"
            >
                Lien d'invitation
            </label>
            <Input
                id={inviteLinkId}
                value={inviteLink}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
            />
            <div className="flex w-full gap-2.5">
                <CopyButton value={roomCode} label="Copier le code" className="flex-1" />
                <CopyButton value={inviteLink} label="Copier le lien" className="flex-1" />
            </div>
        </div>
    );
};

export default LobbyInvitePanel;

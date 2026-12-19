import CopyButton from "@/components/custom/copy-button";

type LobbyInvitePanelProps = {
    roomCode: string;
    inviteLink: string;
};

const LobbyInvitePanel = ({ roomCode, inviteLink }: LobbyInvitePanelProps) => (
    <section className="flex w-full flex-col items-center gap-3 rounded-base border-2 border-border bg-chart-3 p-4 text-foreground shadow-shadow">
        <h1 className="font-bold">Code de la salle</h1>
        <p className="font-grotesque text-5xl leading-none font-extrabold tracking-[0.08em]">
            {roomCode}
        </p>
        <div className="flex w-full gap-2.5">
            <CopyButton value={inviteLink} label="Copier le lien" className="flex-1" />
            <CopyButton value={roomCode} label="Copier le code" className="flex-1" />
        </div>
    </section>
);

export default LobbyInvitePanel;

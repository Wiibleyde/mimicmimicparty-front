import CopyButton from "@/components/custom/copy-button";
import { paths } from "@/lib/paths";
import { spectatorCountLabel } from "@/lib/public-vote/spectator-count";
import OverlayLink from "./overlay-link";

type StreamPanelProps = {
    roomCode: string;
    spectatorCount: number;
    isHost: boolean;
};

const StreamPanel = ({ roomCode, spectatorCount, isHost }: StreamPanelProps) => (
    <div className="flex w-full flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow">
        <p className="font-grotesque text-2xl font-bold text-foreground">Public</p>
        <p role="status" className="text-sm text-foreground">
            {spectatorCountLabel(spectatorCount)}
        </p>
        <CopyButton
            value={`${window.location.origin}${paths.watchRoom}/${roomCode}`}
            label="Copier le lien spectateur"
        />
        {isHost && <OverlayLink roomCode={roomCode} />}
    </div>
);

export default StreamPanel;

import GuestSignupButton from "@/components/custom/auth/guest-signup-button";
import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import StreamPanel from "@/components/custom/public-vote/stream-panel";
import type { useLobbyMode } from "@/hooks/lobby/use-lobby-mode";
import type { useLobbyPacks } from "@/hooks/lobby/use-lobby-packs";
import type { useLobbyWheel } from "@/hooks/lobby/use-lobby-wheel";
import { modeStartBlocker } from "@/lib/lobby/game-modes";
import type { LobbyPlayer } from "@/lib/lobby/waiting-room";
import { paths } from "@/lib/paths";
import LobbyGameModePanel from "./lobby-game-mode-panel";
import LobbyGameModeSummary from "./lobby-game-mode-summary";
import LobbyHostControls from "./lobby-host-controls";
import LobbyInvitePanel from "./lobby-invite-panel";
import LobbyPlayersPanel from "./lobby-players-panel";
import LobbyReadyPanel from "./lobby-ready-panel";
import LobbyRecordingNotice from "./lobby-recording-notice";
import LobbySettingsPanel from "./lobby-settings-panel";
import LobbySoundPackPanel from "./lobby-sound-pack-panel";
import LobbySoundPackSummary from "./lobby-sound-pack-summary";

type LobbyWaitingRoomProps = {
    roomCode: string;
    spectatorCount: number;
    players: LobbyPlayer[];
    isHost: boolean;
    rounds: number;
    onRoundsChange: (rounds: number) => void;
    advance: "auto" | "manual";
    onAdvanceChange: (advance: "auto" | "manual") => void;
    mode: ReturnType<typeof useLobbyMode>;
    wheel: ReturnType<typeof useLobbyWheel>;
    packs: ReturnType<typeof useLobbyPacks>;
    starting: boolean;
    startError: string | null;
    onStart: () => void;
    otherPlayersCount: number;
    notReadyNames: string[];
    ready: boolean;
    onToggleReady: () => void;
    keepTakes: boolean;
    onKeepTakesChange: (keepTakes: boolean) => void;
};

const LobbyWaitingRoom = ({
    roomCode,
    spectatorCount,
    players,
    isHost,
    rounds,
    onRoundsChange,
    advance,
    onAdvanceChange,
    mode,
    wheel,
    packs,
    starting,
    startError,
    onStart,
    otherPlayersCount,
    notReadyNames,
    ready,
    onToggleReady,
    keepTakes,
    onKeepTakesChange,
}: LobbyWaitingRoomProps) => {
    const inviteLink = `${window.location.origin}${paths.joinRoom}?code=${roomCode}`;

    return (
        <PageLayout
            headerButtons={[
                <GuestSignupButton key="signup" roomCode={roomCode} />,
                <LeaveButton key="leave" />,
            ]}
            className="grid w-full flex-1 grid-cols-1 content-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr] lg:gap-8"
        >
            <div className="flex flex-col gap-5 lg:col-start-2">
                <LobbyInvitePanel roomCode={roomCode} inviteLink={inviteLink} />
                <LobbyPlayersPanel players={players} />
                {mode.mode === "public_vote" && (
                    <StreamPanel
                        roomCode={roomCode}
                        spectatorCount={spectatorCount}
                        isHost={isHost}
                    />
                )}
            </div>

            <div className="flex min-w-0 flex-col gap-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
                {isHost ? (
                    <>
                        <LobbyGameModePanel
                            mode={mode.mode}
                            onModeChange={mode.select}
                            disabled={starting}
                        />
                        <LobbySettingsPanel
                            mode={mode.mode}
                            rounds={rounds}
                            onRoundsChange={onRoundsChange}
                            wheel={wheel.enabled}
                            onWheelChange={wheel.toggle}
                            advance={advance}
                            onAdvanceChange={onAdvanceChange}
                            disabled={starting}
                        />
                        <LobbySoundPackPanel
                            packs={packs.packs}
                            selectedIds={packs.selectedIds}
                            loading={packs.loading}
                            failed={packs.failed}
                            personalFailed={packs.personalFailed}
                            onToggle={packs.toggle}
                            onClear={packs.clear}
                            disabled={starting}
                        />
                    </>
                ) : (
                    <>
                        <LobbyGameModeSummary mode={mode.mode} wheel={wheel.enabled} />
                        <LobbySoundPackSummary
                            packs={packs.packs}
                            selectedIds={packs.selectedIds}
                        />
                    </>
                )}
                <LobbyRecordingNotice keepTakes={keepTakes} onChange={onKeepTakesChange} />
            </div>

            <div
                data-sticky-actions
                className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-2.5 border-t-2 border-border bg-background px-4 pt-3 pb-4 max-lg:-mb-6 sm:-mx-6 sm:px-6 lg:top-5 lg:bottom-auto lg:col-start-2 lg:mx-0 lg:self-start lg:border-0 lg:p-0"
            >
                {isHost ? (
                    <LobbyHostControls
                        otherPlayersCount={otherPlayersCount}
                        notReadyNames={notReadyNames}
                        modeBlocker={modeStartBlocker(mode.mode, otherPlayersCount + 1)}
                        starting={starting}
                        startError={startError}
                        onStart={onStart}
                    />
                ) : (
                    <LobbyReadyPanel ready={ready} onToggle={onToggleReady} />
                )}
            </div>
        </PageLayout>
    );
};

export default LobbyWaitingRoom;

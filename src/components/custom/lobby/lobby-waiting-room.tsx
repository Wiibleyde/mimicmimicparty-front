import GuestSignupButton from "@/components/custom/auth/guest-signup-button";
import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import StreamPanel from "@/components/custom/public-vote/stream-panel";
import { Badge } from "@/components/ui/badge";
import type { useLobbyMode } from "@/hooks/lobby/use-lobby-mode";
import type { useLobbyPacks } from "@/hooks/lobby/use-lobby-packs";
import type { useLobbyVoice } from "@/hooks/lobby/use-lobby-voice";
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
import LobbySoundPackPanel from "./lobby-sound-pack-panel";
import LobbySoundPackSummary from "./lobby-sound-pack-summary";
import VoiceModeSelector from "./voice-mode-selector";

type LobbyWaitingRoomProps = {
    roomCode: string;
    spectatorCount: number;
    players: LobbyPlayer[];
    speakingIds: string[];
    isHost: boolean;
    rounds: number;
    onRoundsChange: (rounds: number) => void;
    advance: "auto" | "manual";
    onAdvanceChange: (advance: "auto" | "manual") => void;
    mode: ReturnType<typeof useLobbyMode>;
    voice: ReturnType<typeof useLobbyVoice>;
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
    speakingIds,
    isHost,
    rounds,
    onRoundsChange,
    advance,
    onAdvanceChange,
    mode,
    voice,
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
                <Badge key="room-code" variant="neutral">
                    Salle {roomCode}
                </Badge>,
                <GuestSignupButton key="signup" roomCode={roomCode} />,
                <LeaveButton key="leave" />,
            ]}
            className="flex w-full flex-1 flex-col gap-5 px-5 lg:flex-row lg:items-start lg:gap-7 lg:px-12"
        >
            <LobbyPlayersPanel players={players} speakingIds={speakingIds} />

            <div className="flex w-full min-w-0 flex-col gap-5 lg:flex-1">
                {isHost ? (
                    <>
                        <LobbyGameModePanel
                            mode={mode.mode}
                            onModeChange={mode.select}
                            rounds={rounds}
                            onRoundsChange={onRoundsChange}
                            advance={advance}
                            onAdvanceChange={onAdvanceChange}
                            disabled={starting}
                        />
                        {voice.configured && (
                            <VoiceModeSelector
                                value={voice.chatMode}
                                onChange={voice.selectChatMode}
                                disabled={starting}
                            />
                        )}
                        <LobbySoundPackPanel
                            packs={packs.packs}
                            selectedIds={packs.selectedIds}
                            loading={packs.loading}
                            failed={packs.failed}
                            personalFailed={packs.personalFailed}
                            onToggle={packs.toggle}
                            disabled={starting}
                        />
                    </>
                ) : (
                    <>
                        <LobbyGameModeSummary mode={mode.mode} hostLabel="l'hôte" />
                        <LobbySoundPackSummary
                            packs={packs.packs}
                            selectedIds={packs.selectedIds}
                        />
                    </>
                )}
            </div>

            <div className="flex w-full shrink-0 flex-col gap-5 lg:h-full lg:w-85">
                <LobbyInvitePanel roomCode={roomCode} inviteLink={inviteLink} />
                {mode.mode === "public_vote" && (
                    <StreamPanel
                        roomCode={roomCode}
                        spectatorCount={spectatorCount}
                        isHost={isHost}
                    />
                )}
                <LobbyRecordingNotice keepTakes={keepTakes} onChange={onKeepTakesChange} />
                <div className="hidden lg:block lg:min-h-px lg:flex-1" />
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

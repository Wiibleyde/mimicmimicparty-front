import RoundRevealScreen from "@/components/custom/round/round-reveal-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import ChainRevealScreen from "@/components/custom/telephone/chain-reveal-screen";
import type { useLobbyFavorite } from "@/hooks/lobby/use-lobby-favorite";
import { apiUrl } from "@/lib/api/url";
import { favoriteOfRound } from "@/lib/lobby/favorites";
import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import { chainRevealAudio } from "@/lib/telephone/chain-reveal";
import { chainSteps } from "@/lib/telephone/chain-steps";
import type { PhaseRound, TakeScore } from "@/lib/ws/protocol";

type LobbyRevealViewProps = {
    roomCode: string;
    revealRound: PhaseRound;
    revealedPlayerId: string;
    revealedScore: TakeScore;
    nextRevealedId: string | undefined;
    secondsLeft: number | null;
    playerId: string | undefined;
    roomState: RoomState | null;
    scorePlayers: ScorePlayer[];
    favorite: ReturnType<typeof useLobbyFavorite>;
    isFirstReveal: boolean;
    hostControls: {
        onNext: () => void;
        advancing: boolean;
        onRevealPlayer: (playerId: string) => void;
        previousPlayerId: string | null;
    } | null;
};

const LobbyRevealView = ({
    roomCode,
    revealRound,
    revealedPlayerId,
    revealedScore,
    nextRevealedId,
    secondsLeft,
    playerId,
    roomState,
    scorePlayers,
    favorite,
    isFirstReveal,
    hostControls,
}: LobbyRevealViewProps) => {
    const revealedIsSelf = revealedPlayerId === playerId;
    const favoriteId = favoriteOfRound(favorite.choice, revealRound.id);
    const nameOf = (id: string) => nicknameOf(roomState, id);
    const shared = {
        roundNumber: revealRound.index + 1,
        roundTotal: revealRound.total,
        players: scorePlayers,
        revealedNickname: nameOf(revealedPlayerId),
        revealedIsSelf,
        score: revealedScore,
        rule: revealRound.rule,
        boostedTotal: revealRound.revealedTotal,
        nextStep:
            secondsLeft === null
                ? null
                : {
                      label: nextRevealedId ? nameOf(nextRevealedId) : "Résultats",
                      secondsLeft,
                  },
        favorite: revealedIsSelf
            ? null
            : {
                  chosen: favoriteId === revealedPlayerId,
                  currentChoice: favoriteId ? nameOf(favoriteId) : null,
                  onPick: () => favorite.pick(revealRound.id, revealedPlayerId),
              },
    };

    if (revealRound.chain) {
        const audio = chainRevealAudio(revealRound, revealRound.chain, revealedPlayerId, nameOf);
        return (
            <ChainRevealScreen
                {...shared}
                roomCode={roomCode}
                sourceLabel={audio.sourceLabel}
                links={revealRound.chain.links}
                revealOrder={revealRound.revealOrder}
                steps={chainSteps(revealRound.chain, playerId, nameOf).map((step) => ({
                    ...step,
                    takeUrl: step.takeUrl && apiUrl(step.takeUrl),
                }))}
                autoplayUrls={audio.autoplayUrls.map(apiUrl)}
                hostControls={hostControls}
            />
        );
    }

    return (
        <RoundRevealScreen
            {...shared}
            soundId={revealRound.soundId}
            soundUrl={revealRound.soundUrl ? apiUrl(revealRound.soundUrl) : null}
            takeUrl={revealRound.takeUrl ? apiUrl(revealRound.takeUrl) : null}
            isFirstReveal={isFirstReveal}
            hostControls={hostControls}
        />
    );
};

export default LobbyRevealView;

import RoundRevealScreen from "@/components/custom/round/round-reveal-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { useLobbyFavorite } from "@/hooks/lobby/use-lobby-favorite";
import { apiUrl } from "@/lib/api/url";
import { favoriteOfRound } from "@/lib/lobby/favorites";
import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import type { PhaseRound, TakeScore } from "@/lib/ws/protocol";

type LobbyRevealViewProps = {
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
        onNext: () => boolean;
        onRevealPlayer: (playerId: string) => void;
        previousPlayerId: string | null;
    } | null;
};

const LobbyRevealView = ({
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

    return (
        <RoundRevealScreen
            roundNumber={revealRound.index + 1}
            roundTotal={revealRound.total}
            players={scorePlayers}
            revealedNickname={nicknameOf(roomState, revealedPlayerId)}
            revealedIsSelf={revealedIsSelf}
            score={revealedScore}
            rule={revealRound.rule}
            boostedTotal={revealRound.revealedTotal}
            soundUrl={revealRound.soundUrl ? apiUrl(revealRound.soundUrl) : null}
            takeUrl={revealRound.takeUrl ? apiUrl(revealRound.takeUrl) : null}
            nextStep={
                secondsLeft === null
                    ? null
                    : {
                          label: nextRevealedId
                              ? nicknameOf(roomState, nextRevealedId)
                              : "Résultats",
                          secondsLeft,
                      }
            }
            favorite={
                revealedIsSelf
                    ? null
                    : {
                          chosen: favoriteId === revealedPlayerId,
                          currentChoice: favoriteId ? nicknameOf(roomState, favoriteId) : null,
                          onPick: () => favorite.pick(revealRound.id, revealedPlayerId),
                      }
            }
            isFirstReveal={isFirstReveal}
            hostControls={hostControls}
        />
    );
};

export default LobbyRevealView;

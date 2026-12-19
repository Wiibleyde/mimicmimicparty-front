import MysteryAnswer from "@/components/custom/mystery/mystery-answer";
import ReplayPanel from "@/components/custom/replay/replay-panel";
import FunnyVoteScreen from "@/components/custom/round/funny-vote-screen";
import RoundIntermissionScreen from "@/components/custom/round/round-intermission-screen";
import FinalRankingScreen from "@/components/custom/scoreboard/final-ranking-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import ChainLinkList from "@/components/custom/telephone/chain-link-list";
import DriftCurveChart from "@/components/custom/telephone/drift-curve-chart";
import type { LobbyConnection } from "@/hooks/lobby/lobby-connection";
import type { useLobbyFavorite } from "@/hooks/lobby/use-lobby-favorite";
import type { useLobbyGuess } from "@/hooks/lobby/use-lobby-guess";
import type { useLobbyReplay } from "@/hooks/lobby/use-lobby-replay";
import type { useLobbyRound } from "@/hooks/lobby/use-lobby-round";
import { favoriteOfRound, gameFavoriteSummary, roundFavoriteSummary } from "@/lib/lobby/favorites";
import { toFinalRanking } from "@/lib/lobby/final-ranking";
import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import type { Standings } from "@/lib/lobby/score-board";
import { mysteryAnswerTitle } from "@/lib/mystery/mystery-view";
import type { TakeAudio } from "@/lib/take/take-recorder";
import { chainSteps } from "@/lib/telephone/chain-steps";
import type { GameTitle, PhaseChange, SoundFeatures } from "@/lib/ws/protocol";
import LobbyActiveRoundView, { ACTIVE_ROUND_PHASES } from "./lobby-active-round-view";
import LobbyRevealView from "./lobby-reveal-view";
import LobbyVoteView, { VOTE_PHASES } from "./lobby-vote-view";

type LobbyRoundViewProps = {
    game: PhaseChange;
    playerId: string | undefined;
    roomState: RoomState | null;
    standings: Standings;
    titles: GameTitle[];
    scorePlayers: ScorePlayer[];
    round: ReturnType<typeof useLobbyRound>;
    favorite: ReturnType<typeof useLobbyFavorite>;
    guess: ReturnType<typeof useLobbyGuess>;
    bestTakes: ReturnType<typeof useLobbyReplay>;
    serverNow: () => number;
    playerCount: number;
    isHost: boolean;
    send: LobbyConnection["send"];
    spectatorCount: number;
    replay: { replaying: boolean; error: string | null; onPlayAgain: () => void };
    imitation: {
        onAudio: (audio: TakeAudio) => void;
        onFeatures: (features: SoundFeatures) => Promise<void>;
    };
};

const LobbyRoundView = ({
    game,
    playerId,
    roomState,
    standings,
    titles,
    scorePlayers,
    round,
    favorite,
    guess,
    bestTakes,
    serverNow,
    playerCount,
    isHost,
    send,
    spectatorCount,
    replay,
    imitation,
}: LobbyRoundViewProps) => {
    const { view, intermissionSecondsLeft } = round;
    const roundNumber = (game.round?.index ?? 0) + 1;
    const roundTotal = game.round?.total ?? 1;
    const { revealRound } = view;
    const hostControls = isHost
        ? {
              onNext: round.onNext,
              advancing: round.advancing,
              onRevealPlayer: round.onRevealPlayer,
              previousPlayerId: view.previousRevealedId,
          }
        : null;
    const nameOf = (id: string) => nicknameOf(roomState, id);

    if (view.skippedFromRound) {
        return (
            <RoundIntermissionScreen
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                players={scorePlayers}
                secondsLeft={intermissionSecondsLeft}
                message="Le son n'a pas chargé à temps : tu ne joues pas cette manche."
            />
        );
    }
    if (ACTIVE_ROUND_PHASES.includes(game.phase)) {
        return (
            <LobbyActiveRoundView
                game={game}
                selfId={playerId}
                nameOf={nameOf}
                scorePlayers={scorePlayers}
                round={round}
                serverNow={serverNow}
                playerCount={playerCount}
                presentIds={(roomState?.players ?? []).map(({ id }) => id)}
                guess={guess}
                imitation={imitation}
            />
        );
    }
    if (game.round?.vote?.candidates.length && VOTE_PHASES.includes(game.phase)) {
        return (
            <LobbyVoteView
                round={game.round}
                vote={game.round.vote}
                roomState={roomState}
                players={scorePlayers}
                secondsLeft={intermissionSecondsLeft}
                spectatorCount={spectatorCount}
                isHost={isHost}
                send={send}
                onNext={round.onNext}
                advancing={round.advancing}
            />
        );
    }
    if (game.phase === "funny_vote" && game.round) {
        const roundId = game.round.id;
        return (
            <FunnyVoteScreen
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                players={scorePlayers}
                candidates={(roomState?.players ?? []).filter(({ id }) => id !== playerId)}
                choiceId={favoriteOfRound(favorite.choice, roundId)}
                secondsLeft={intermissionSecondsLeft}
                onPick={(id) => favorite.pick(roundId, id)}
                hostControls={hostControls}
            />
        );
    }
    if (game.phase === "finished") {
        return (
            <FinalRankingScreen
                players={toFinalRanking(
                    standings.entries,
                    roomState?.players ?? [],
                    playerId,
                    titles,
                )}
                hostName={nameOf(roomState?.hostId ?? "")}
                isHost={isHost}
                replaying={replay.replaying}
                error={replay.error}
                onPlayAgain={replay.onPlayAgain}
                favoriteSummary={gameFavoriteSummary(favorite.results, nameOf)}
                bestTakes={
                    <ReplayPanel
                        replay={bestTakes}
                        roomState={roomState}
                        selfId={playerId}
                        isHost={isHost}
                        serverNow={serverNow}
                    />
                }
            />
        );
    }
    if (revealRound?.revealedPlayerId && revealRound.revealedScore) {
        return (
            <LobbyRevealView
                key={`${revealRound.id}:${revealRound.revealedPlayerId}`}
                revealRound={revealRound}
                revealedPlayerId={revealRound.revealedPlayerId}
                revealedScore={revealRound.revealedScore}
                nextRevealedId={view.nextRevealedId}
                secondsLeft={intermissionSecondsLeft}
                playerId={playerId}
                roomState={roomState}
                scorePlayers={scorePlayers}
                favorite={favorite}
                isFirstReveal={round.isFirstReveal}
                hostControls={hostControls}
            />
        );
    }
    return (
        <RoundIntermissionScreen
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            players={scorePlayers}
            secondsLeft={intermissionSecondsLeft}
            hostControls={hostControls}
            title={game.round?.mystery && mysteryAnswerTitle(game.round.mystery)}
            highlight={roundFavoriteSummary(game, favorite.results, nameOf)}
        >
            {game.round?.chain && (
                <div className="flex w-full max-w-md flex-col gap-3">
                    <DriftCurveChart
                        links={game.round.chain.links}
                        revealOrder={game.round.revealOrder}
                    />
                    <ChainLinkList steps={chainSteps(game.round.chain, playerId, nameOf)} />
                </div>
            )}
            {game.round?.mystery && <MysteryAnswer mystery={game.round.mystery} nameOf={nameOf} />}
        </RoundIntermissionScreen>
    );
};

export default LobbyRoundView;

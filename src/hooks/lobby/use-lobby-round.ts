import { useEffect, useRef, useState } from "react";
import { preloadReferencePitch } from "@/hooks/audio/use-reference-pitch";
import { useRoundPlayback } from "@/hooks/audio/use-round-playback";
import { useSoundPreload } from "@/hooks/audio/use-sound-preload";
import { useCountdown } from "@/hooks/realtime/use-countdown";
import { useDeadlineDuration } from "@/hooks/realtime/use-deadline-duration";
import { deriveRoundView, imitatingMaxSeconds } from "@/lib/lobby/round-view";
import { TAKE_COUNTDOWN_SECONDS } from "@/lib/take/take-countdown";
import type { PhaseChange, ReadyProgress } from "@/lib/ws/protocol";
import type { LobbyConnection } from "./lobby-connection";

const FALLBACK_IMITATING_SECONDS = 15;

type LobbyRoundOptions = {
    game: PhaseChange | null;
    readyProgress: ReadyProgress | null;
    selfId: string;
    connection: Pick<LobbyConnection, "status" | "send" | "serverNow">;
};

export function useLobbyRound({ game, readyProgress, selfId, connection }: LobbyRoundOptions) {
    const { status: connectionStatus, send, serverNow } = connection;
    const view = deriveRoundView(game, selfId);
    const { loadingRound, listeningRound } = view;
    const gameRoundId = game?.round?.id;

    const playback = useRoundPlayback(listeningRound, serverNow);
    const preload = useSoundPreload(view.preloadRound);
    const roundPreload =
        preload.roundId === gameRoundId
            ? preload
            : { ...preload, status: "loading" as const, slow: false };
    const roundProgress =
        readyProgress && readyProgress.roundId === gameRoundId ? readyProgress : null;

    const intermissionSecondsLeft = useCountdown(
        view.isIntermissionPhase || view.skippedFromRound ? (game?.deadline ?? null) : null,
        serverNow,
    );
    const turnSecondsLeft = useCountdown(
        view.chainWaiting || view.mysteryWaiting || game?.phase === "guessing"
            ? (game?.deadline ?? null)
            : null,
        serverNow,
    );
    const recordableSeconds = useDeadlineDuration(
        view.imitatingDeadline,
        () => serverNow() + TAKE_COUNTDOWN_SECONDS * 1000,
        FALLBACK_IMITATING_SECONDS,
    );
    const roundSoundSeconds =
        playback.roundId === gameRoundId && playback.duration > 0
            ? Math.ceil(playback.duration)
            : null;

    const [advancedFrom, setAdvancedFrom] = useState<PhaseChange | null>(null);

    const revealedPlayerId = view.revealRound?.revealedPlayerId ?? null;
    const discoveredRef = useRef({
        roundId: gameRoundId,
        ids: new Set<string>(),
    });
    if (discoveredRef.current.roundId !== gameRoundId) {
        discoveredRef.current = { roundId: gameRoundId, ids: new Set() };
    }
    const isFirstReveal =
        revealedPlayerId !== null && !discoveredRef.current.ids.has(revealedPlayerId);
    useEffect(() => {
        if (revealedPlayerId) discoveredRef.current.ids.add(revealedPlayerId);
    }, [revealedPlayerId]);

    useEffect(() => {
        if (preload.status !== "loaded" || !preload.roundId || connectionStatus !== "open") return;
        if (loadingRound?.id !== preload.roundId) return;
        send({ type: "ready", payload: { roundId: preload.roundId } });
    }, [preload.status, preload.roundId, loadingRound?.id, connectionStatus, send]);

    const listeningSoundId = view.showReferencePitch ? (listeningRound?.soundId ?? null) : null;
    const listeningSoundUrl = listeningRound?.soundUrl ?? null;
    useEffect(() => {
        if (playback.status !== "playing") return;
        if (listeningSoundId && listeningSoundUrl) {
            preloadReferencePitch(listeningSoundId, listeningSoundUrl);
        }
    }, [playback.status, listeningSoundId, listeningSoundUrl]);

    return {
        view,
        playback,
        preload,
        roundPreload,
        roundProgress,
        isFirstReveal,
        intermissionSecondsLeft,
        turnSecondsLeft,
        imitatingMaxSeconds: imitatingMaxSeconds(roundSoundSeconds, recordableSeconds),
        // Chaque phase_changed crée un nouvel objet game, même à étape identique après une reconnexion.
        advancing: game !== null && advancedFrom === game,
        onNext: () => {
            if (send({ type: "next" })) setAdvancedFrom(game);
        },
        onRevealPlayer: (playerId: string) =>
            send({ type: "reveal_player", payload: { playerId } }),
    };
}

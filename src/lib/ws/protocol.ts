import type { PlayerColorId } from "@/lib/player-colors";

export type SoundFeatures = {
    version: 1;
    sampleRate: 16_000;
    hopMs: 10 | 20;
    durationMs: number;
    /** Hauteur MIDI par trame de `hopMs`, `null` sur les trames non voisées. */
    pitch: (number | null)[];
    /** Instants des attaques en ms, strictement croissants et espacés d'au moins 50 ms. */
    onsets: number[];
};

export type GameModeId = "classic" | "telephone" | "public_vote" | "mystery";

/** `off` : pas de chat vocal. `always` ajoute la roue et le vote du public aux pauses entre les manches. */
export type VoiceChatMode = "off" | "between_rounds" | "always";

export type RoomSettings = { packIds: string[]; mode: GameModeId; voiceChatMode: VoiceChatMode };

/** `cameraPlayerId` : seul joueur dont la caméra peut être montrée en ce moment. */
export type VoiceState = { open: boolean; cameraPlayerId: string | null };

export type ClientMessage =
    | { type: "ping"; payload: { ts: number } }
    | { type: "rejoin"; payload: { code: string; sessionToken: string } }
    | {
          type: "start_game";
          payload?: { rounds?: number; advance?: "auto" | "manual" };
      }
    | { type: "update_settings"; payload: Partial<RoomSettings> }
    | { type: "next" }
    | { type: "reveal_player"; payload: { playerId: string } }
    /** `duration` en ms. */
    | { type: "open_vote"; payload: { roundId: string; duration: number } }
    | { type: "close_vote" }
    | { type: "favorite"; payload: { roundId: string; playerId: string } }
    | { type: "lobby_ready"; payload: { ready: boolean } }
    | { type: "set_camera"; payload: { on: boolean } }
    | { type: "play_again" }
    | { type: "keep_takes"; payload: { keep: boolean } }
    | { type: "replay_control"; payload: ReplayControl }
    | { type: "ready"; payload: { roundId: string } }
    | { type: "playback_started"; payload: { roundId: string; playedAt: number } }
    | {
          type: "imitation_submitted";
          payload: { roundId: string; features: SoundFeatures };
      }
    | { type: "guess"; payload: { roundId: string; choice: number } };

export type Ballot = { roundId: string; targetPlayerId: string };

export type VoteUpdate = { roundId: string; counts: Record<string, number> };

/** Messages acceptés sur `/ws/watch` : le public ne peut envoyer aucune commande de joueur. */
export type AudienceClientMessage =
    | { type: "ping"; payload: { ts: number } }
    | { type: "rejoin"; payload: { code: string; sessionToken: string } }
    | { type: "overlay"; payload: { code: string; token: string } }
    | { type: "vote"; payload: Ballot };

export type RoomPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    /** `null` pour un invité. */
    userId: string | null;
    /** Chemin relatif (`/avatars/{fichier}.webp`), à préfixer par l'URL de l'API. `null` sans avatar. */
    avatarUrl: string | null;
    lobbyReady: boolean;
    connected: boolean;
    /** Coupé du chat vocal par l'hôte ou un modérateur. */
    voiceMuted: boolean;
    /** Caméra allumée par le joueur, montrée seulement à son tour. */
    cameraOn: boolean;
};

export type Phase =
    | "lobby"
    | "wheel"
    | "loading"
    | "listening"
    | "imitating"
    | "guessing"
    | "reveal"
    | "voting"
    | "results"
    | "funny_vote"
    | "finished";

export type TakeScore = {
    total: number;
    pitch: number | null;
    rhythm: number | null;
};

export type WheelRuleId =
    | "saturated"
    | "double"
    | "echo"
    | "bonus"
    | "transposed"
    | "chopped"
    | "fart";

export type ChainLinkStatus = "waiting" | "active" | "done" | "missed";

export type ChainLink = {
    playerId: string;
    /** Maillon écouté : `null` = son original. Connu dès que le maillon a commencé. */
    sourcePlayerId: string | null;
    status: ChainLinkStatus;
    /** Prise du maillon, seulement en `reveal` pour un maillon déjà révélé. */
    takeUrl: string | null;
    originalScore: number | null;
    previousScore: number | null;
};

export type PhaseChain = {
    /** Joueur du maillon en cours en `loading`, `listening` et `imitating`, sinon `null`. */
    activePlayerId: string | null;
    /** Ce que le joueur actif écoute, à préfixer par l'URL de l'API. `null` hors `loading`, `listening` et `imitating`. */
    sourceUrl: string | null;
    links: ChainLink[];
};

export type PhaseVote = {
    status: "pending" | "open" | "closed";
    /** Prise écoutable pendant la phase `voting`, `null` sans audio. Chemin à préfixer par l'URL de l'API. */
    candidates: { playerId: string; takeUrl: string | null }[];
    counts: Record<string, number>;
    /** Vide avant la clôture et sans aucun vote, plusieurs en cas d'égalité. */
    winnerIds: string[];
};

/** Son mystère, propre à chaque joueur : le nom du son ne va jamais à l'imitateur avant les résultats. */
export type PhaseMystery = {
    imitatorId: string;
    /** Noms des sons proposés, `null` pour l'imitateur avant les résultats. */
    choices: string[] | null;
    /** Devineurs qui ont répondu, sans leur choix. */
    guessedIds: string[];
    /** Réponse du joueur (index dans `choices`), `null` s'il n'a pas répondu. */
    ownChoice: number | null;
    /** Prise de l'imitateur, à préfixer par l'URL de l'API, seulement en `guessing`. */
    takeUrl: string | null;
    /** Bonne réponse, réponse de chaque devineur et points du round (règle de la roue comprise) : seulement aux résultats. */
    answer: number | null;
    guesses: Record<string, number> | null;
    points: Record<string, number> | null;
};

export type PhaseRound = {
    id: string;
    index: number;
    total: number;
    rule: WheelRuleId;
    soundId: string | null;
    /** Chemin relatif (`/sounds/{id}/playback.mp3`), à préfixer par l'URL de l'API. */
    soundUrl: string | null;
    /** En `wheel`, départ de l'animation de la roue ; en `listening`, heure de lecture du son. */
    startAt: number | null;
    skippedIds: string[];
    revealOrder: string[];
    revealedPlayerId: string | null;
    /**
     * Chemin relatif du MP3 de la prise révélée, à préfixer par l'URL de l'API.
     * `null` hors `reveal`, ou si le joueur révélé n'a pas envoyé d'audio : le reveal n'affiche alors que le score.
     */
    takeUrl: string | null;
    revealedScore: TakeScore | null;
    /** `revealedScore.total` avec la règle de la roue (x2, +50) : le total qui compte au classement. */
    revealedTotal: number | null;
    scores: Record<string, number>;
    mode: GameModeId;
    /** `null` hors Téléphone arabe. */
    chain: PhaseChain | null;
    /** `null` hors mode Public vote. */
    vote: PhaseVote | null;
    /** `null` hors Son mystère. En Son mystère, `soundId` et `soundUrl` valent `null` pour les devineurs avant les résultats. */
    mystery: PhaseMystery | null;
};

export type PhaseChange = {
    phase: Phase;
    round: PhaseRound | null;
    deadline: number | null;
};

export type ReadyProgress = { roundId: string; ready: number; total: number };

export type RoundResults = {
    roundId: string;
    scores: Record<string, TakeScore>;
};

export type LeaderboardEntry = {
    playerId: string;
    total: number;
    bestRound: number;
    rank: number;
};

/** Prise conservée pour la fin de partie. `soundUrl` et `takeUrl` sont à préfixer par l'URL de l'API. */
export type ReplayTake = {
    roundId: string;
    roundIndex: number;
    soundId: string | null;
    soundUrl: string | null;
    playerId: string;
    score: number;
    takeUrl: string;
};

type ReplayControl = {
    roundId: string;
    playerId: string;
    positionMs: number;
    playing: boolean;
};

export type ReplayState = {
    roundId: string;
    playerId: string;
    positionMs: number;
    /** Heure serveur à laquelle `positionMs` est audible, `null` en pause. */
    startAt: number | null;
};

export type GameTitleId = "funniest" | "most_accurate" | "steadiest" | "latest" | "earliest";

export type GameTitle = {
    id: GameTitleId;
    playerIds: string[];
};

export type FavoriteResults = {
    roundId: string;
    votes: Record<string, number>;
    totals: Record<string, number>;
};

export type PlaybackReport = {
    roundId: string;
    startAt: number;
    players: { playerId: string; deltaMs: number }[];
    spreadMs: number;
};

export type ServerMessage =
    | { type: "welcome"; payload: { clientId: string } }
    | {
          type: "players_updated";
          payload: { hostId: string; players: RoomPlayer[] };
      }
    | { type: "settings_updated"; payload: RoomSettings }
    /** Reçu seulement si le chat vocal est configuré. `open` : les joueurs peuvent parler dans cette phase. */
    | { type: "voice_state"; payload: VoiceState }
    | { type: "spectators_updated"; payload: { count: number } }
    | { type: "player_disconnected"; payload: { playerId: string } }
    | { type: "player_reconnected"; payload: { playerId: string } }
    | { type: "game_started" }
    | { type: "phase_changed"; payload: PhaseChange }
    | { type: "vote_update"; payload: VoteUpdate }
    | { type: "vote_recorded"; payload: Ballot }
    | { type: "ready_progress"; payload: ReadyProgress }
    | { type: "round_started"; payload: { roundId: string; startAt: number } }
    | { type: "round_results"; payload: RoundResults }
    | { type: "leaderboard"; payload: { entries: LeaderboardEntry[] } }
    | { type: "favorites"; payload: FavoriteResults }
    | { type: "titles"; payload: { titles: GameTitle[] } }
    | { type: "replay_takes"; payload: { takes: ReplayTake[] } }
    | { type: "replay_state"; payload: ReplayState }
    | { type: "playback_report"; payload: PlaybackReport }
    | { type: "pong"; payload: { ts: number; serverTs: number } }
    | { type: "error"; payload: { code: ErrorCode; message: string } };

export type AccountServerMessage =
    | { type: "presence_snapshot"; payload: { onlineIds: string[] } }
    | { type: "friend_presence"; payload: { userId: string; online: boolean } }
    | { type: "friends_changed" }
    | {
          type: "invitation_received";
          payload: {
              invitationId: string;
              roomCode: string;
              from: { userId: string; pseudo: string; avatarUrl: string | null };
              expiresAt: number;
          };
      }
    | { type: "invitation_expired"; payload: { invitationId: string } }
    | {
          type: "sanction_received";
          payload: {
              sanctionType: "WARNING" | "MUTE" | "BAN";
              reason: string;
              expiresAt: number | null;
          };
      }
    | {
          type: "submission_reviewed";
          payload: {
              submissionId: string;
              name: string;
              status: "ACCEPTED" | "REJECTED" | "NEEDS_CHANGES";
              comment: string | null;
          };
      };

export type ErrorCode =
    | "INVALID_JSON"
    | "INVALID_MESSAGE"
    | "NOT_HOST"
    | "GAME_ALREADY_STARTED"
    | "PLAYERS_NOT_READY"
    | "NOT_ENOUGH_SOUNDS"
    | "PACK_UNAVAILABLE"
    | "PACK_LOCKED"
    | "MODE_UNAVAILABLE"
    | "NOT_ENOUGH_PLAYERS"
    | "NOT_YOUR_TURN"
    | "ROUND_NOT_FOUND"
    | "INVALID_PHASE"
    | "INVALID_REVEAL_TARGET"
    | "INVALID_FAVORITE"
    | "INVALID_VOTE"
    | "INVALID_REPLAY"
    | "PLAYER_SKIPPED"
    | "INVALID_GUESS"
    | "INVALID_SESSION"
    | "INTERNAL_ERROR";

const SERVER_MESSAGE_TYPES = new Set<string>([
    "welcome",
    "players_updated",
    "settings_updated",
    "voice_state",
    "spectators_updated",
    "player_disconnected",
    "player_reconnected",
    "game_started",
    "phase_changed",
    "vote_update",
    "vote_recorded",
    "ready_progress",
    "round_started",
    "round_results",
    "leaderboard",
    "favorites",
    "titles",
    "replay_takes",
    "replay_state",
    "playback_report",
    "pong",
    "error",
]);

const ACCOUNT_SERVER_MESSAGE_TYPES = new Set<string>([
    "presence_snapshot",
    "friend_presence",
    "friends_changed",
    "invitation_received",
    "invitation_expired",
    "sanction_received",
    "submission_reviewed",
]);

function parseKnownMessage(raw: unknown, types: Set<string>): unknown {
    if (typeof raw !== "string") return null;
    try {
        const data: unknown = JSON.parse(raw);
        if (
            typeof data === "object" &&
            data !== null &&
            "type" in data &&
            typeof data.type === "string" &&
            types.has(data.type)
        ) {
            return data;
        }
    } catch {}
    return null;
}

export function parseServerMessage(raw: unknown): ServerMessage | null {
    return parseKnownMessage(raw, SERVER_MESSAGE_TYPES) as ServerMessage | null;
}

export function parseAccountServerMessage(raw: unknown): AccountServerMessage | null {
    return parseKnownMessage(raw, ACCOUNT_SERVER_MESSAGE_TYPES) as AccountServerMessage | null;
}

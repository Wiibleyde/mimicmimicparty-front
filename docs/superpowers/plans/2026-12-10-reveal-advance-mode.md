# Enchaînement auto/manuel des reveals et résultats (front) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the host pick auto/manual advance in the lobby and send it with `start_game`;
give the host a « Suivant » button and a way to go back to an already-revealed player's take
during `reveal`; show guests the right waiting state in both modes.

**Architecture:** Mirrors the existing `rounds`/`RoundsSelector` pattern for the new
`advance` choice (lobby state -> `start_game` payload). The reveal-navigation half of this
plan (`reveal_player`) is a pure front mirror of a back message that already exists on an
open, unmerged back PR (#69, see the spec) - nothing here waits on that PR merging, since the
front only needs its own copy of the protocol types to compile and test against.

**Tech Stack:** React 19, TypeScript, Vite, Bun, Vitest, Testing Library, Playwright, Biome.

**Spec:** `/Users/gabriellebaquie/Code/Learning/Schools/Ynov/M2/mimicmimicparty/docs/superpowers/specs/2026-12-10-enchainement-reveal-results-design.md`

## Global Constraints

- Code and identifiers in English, comments and docs in French.
- Conventional Commits with the ticket id: `feat: ... (SCRUM-433)`.
- Kebab-case filenames, no barrel files, no `../` imports (use `@/`), `lib/` never depends on
  `components/`/`hooks/`.
- `bun run check` (Biome), `bun run build`, `bun run test`, `bun run test:e2e` must pass before
  any commit (CI parity).
- No new protocol field for which advance mode is active: `deadline === null` during `reveal`/
  `results` already means "no timer," in both modes (the back plan only ever makes `deadline`
  null in `reveal`/`results` when manual - never in auto).
- `reveal_player` is host-only, `reveal` phase only, target already revealed or the next one -
  enforced by the back; the front only needs to decide which players it *offers* as clickable,
  not to re-validate the back's rule.

## Review Focus

- `RoundIntermissionScreen` currently infers "Partie terminée" from `secondsLeft === null`
  alone (`src/components/custom/round/round-intermission-screen.tsx`). Once manual mode also
  sends `deadline: null` in `results` mid-game, that inference is wrong - a mid-game manual
  `results` must read "En attente de l'hôte", not "Partie terminée". This is a real
  regression risk, not a hypothetical: fix the condition, don't just add a new message string
  next to the old one.
- A guest must never see a « Suivant » or « Précédent » control, in either mode: only
  `isHost` renders them. Test this explicitly, not just that the host sees them.
- `reveal_player` must only be offered for a player the host could legally pick (already
  revealed this round) - clicking the currently-displayed player, or a player with no
  `roundScore` yet, must not be wired to send anything.
- The autoplay added by SCRUM-432 (`RoundRevealScreen`'s `useEffect` on `takeUrl`) must still
  fire exactly once per revealed player after this change - `reveal_player`/`next` changing
  `revealedPlayerId` goes through the same remount-by-`key` path in `lobby-round-view.tsx`,
  so no new code should be needed for it, but a test should pin that an existing reveal
  doesn't replay its take a second time just because the sidebar re-rendered.
- Sending `start_game` with no interaction with the new selector must keep sending exactly
  what it sent before this change (no `payload.advance` key at all) - a guest-visible lobby
  must not regress because `advance` always gets serialized as `"auto"` explicitly.

---

### Task 1: Advance selector in the lobby, sent with `start_game`

**Files:**
- Create: `src/components/custom/lobby/advance-selector.tsx`
- Create: `src/components/custom/lobby/advance-selector.test.tsx`
- Modify: `src/components/custom/lobby/lobby-game-mode-panel.tsx`
- Modify: `src/components/custom/lobby/lobby-game-mode-summary.tsx`
- Modify: `src/components/custom/lobby/lobby-waiting-room.tsx`
- Modify: `src/components/custom/lobby/lobby-page.tsx`
- Modify: `src/hooks/lobby/use-lobby-actions.ts`
- Modify: `src/lib/ws/protocol.ts`
- Modify: `docs/features/lobby-hote.md`

**Interfaces:**
- Produces: `useLobbyActions(...)` gains `advance: "auto" | "manual"` and
  `setAdvance: (advance: "auto" | "manual") => void` in its returned object, alongside the
  existing `rounds`/`setRounds`. `startGame()` sends
  `{ type: "start_game", payload: { rounds, advance } }`.

- [ ] **Step 1: Write the failing test for the selector component**

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdvanceSelector from "./advance-selector";

describe("AdvanceSelector", () => {
  it("appelle onChange avec le mode cliqué", () => {
    const onChange = vi.fn();
    render(<AdvanceSelector value="auto" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Manuel" }));

    expect(onChange).toHaveBeenCalledWith("manual");
  });

  it("marque le mode actif comme sélectionné", () => {
    render(<AdvanceSelector value="manual" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Manuel" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Automatique" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("désactive les deux boutons quand disabled", () => {
    render(<AdvanceSelector value="auto" onChange={() => {}} disabled />);
    expect(screen.getByRole("button", { name: "Automatique" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Manuel" })).toBeDisabled();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `bun run test advance-selector`
Expected: FAIL - `./advance-selector` doesn't exist yet.

- [ ] **Step 3: Implement `AdvanceSelector`**

`src/components/custom/lobby/advance-selector.tsx`: a two-button segmented control, same
props shape and visual language as `rounds-selector.tsx` (`Button` from `@/components/ui/
button`, `aria-pressed` on each option, `disabled` prop disables both):

```tsx
type AdvanceSelectorProps = {
  value: "auto" | "manual";
  onChange: (value: "auto" | "manual") => void;
  disabled?: boolean;
};
```

Labels: "Automatique" / "Manuel" (exact strings the tests above use).

- [ ] **Step 4: Run the test to verify it passes**

Run: `bun run test advance-selector`
Expected: PASS, 3/3.

- [ ] **Step 5: Write the failing test for `useLobbyActions`**

In `src/hooks/lobby/use-lobby-actions.test.ts` (extend the existing file, or create it
following the same `renderHook` + fake `send` pattern as the file's existing `rounds`/
`startGame` tests):

```ts
it("envoie l'enchaînement choisi avec start_game, auto par défaut", () => {
  const send = vi.fn(() => true);
  const { result } = renderHook(() => useLobbyActions({ status: "open", send }));

  result.current.startGame();
  expect(send).toHaveBeenLastCalledWith({
    type: "start_game",
    payload: { rounds: result.current.rounds, advance: "auto" },
  });

  act(() => result.current.setAdvance("manual"));
  result.current.startGame();
  expect(send).toHaveBeenLastCalledWith({
    type: "start_game",
    payload: { rounds: result.current.rounds, advance: "manual" },
  });
});
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `bun run test use-lobby-actions`
Expected: FAIL - `setAdvance` is not a function, `payload` has no `advance` key.

- [ ] **Step 7: Implement**

In `src/lib/ws/protocol.ts`: `start_game`'s payload becomes
`payload?: { rounds?: number; advance?: "auto" | "manual" }`.

In `src/hooks/lobby/use-lobby-actions.ts`: add `const [advance, setAdvance] = useState<"auto"
| "manual">("auto");`, include `advance` in `startGame()`'s `send(...)` payload, return
`advance`/`setAdvance` alongside `rounds`/`setRounds`.

- [ ] **Step 8: Run the test to verify it passes**

Run: `bun run test use-lobby-actions`
Expected: PASS.

- [ ] **Step 9: Wire the selector into the lobby panel and page**

- `lobby-game-mode-panel.tsx`: add `advance`/`onAdvanceChange` props, render
  `<AdvanceSelector value={advance} onChange={onAdvanceChange} disabled={disabled} />` next to
  `RoundsSelector`.
- `lobby-game-mode-summary.tsx`: add one line to the existing static summary noting the host
  also picks the advance mode (no live value - see the spec's "Décisions prises" section for
  why: same non-live pattern as `rounds` today).
- `lobby-waiting-room.tsx`: thread `advance`/`onAdvanceChange` props through to
  `LobbyGameModePanel` the same way `rounds`/`onRoundsChange` already are.
- `lobby-page.tsx`: pass `actions.advance`/`actions.setAdvance` to `LobbyWaitingRoom` the same
  way `actions.rounds`/`actions.setRounds` already are.

No new test for this step beyond what Steps 1-8 already cover (prop threading has no new
branching to test); `bun run build` (Step 11) is the check that every prop is wired.

- [ ] **Step 10: Update the doc**

In `docs/features/lobby-hote.md`, extend the "Nombre de manches" bullet's paragraph (or add a
sibling bullet) describing the new `AdvanceSelector`: two options, "Automatique" (default,
current behaviour) / "Manuel", same non-persisted local-state pattern, sent in
`start_game.payload.advance`.

- [ ] **Step 11: Run the full suite and build**

Run: `bun run check && bun run build && bun run test`
Expected: all pass, no regression.

- [ ] **Step 12: Commit**

```bash
git add src/components/custom/lobby/advance-selector.tsx \
  src/components/custom/lobby/advance-selector.test.tsx \
  src/components/custom/lobby/lobby-game-mode-panel.tsx \
  src/components/custom/lobby/lobby-game-mode-summary.tsx \
  src/components/custom/lobby/lobby-waiting-room.tsx \
  src/components/custom/lobby/lobby-page.tsx \
  src/hooks/lobby/use-lobby-actions.ts src/hooks/lobby/use-lobby-actions.test.ts \
  src/lib/ws/protocol.ts docs/features/lobby-hote.md
git commit -m "feat: let the host choose auto or manual advance in the lobby (SCRUM-433)"
```

### Task 2: Protocol mirror for `reveal_player`, `next`/`reveal_player` senders

**Files:**
- Modify: `src/lib/ws/protocol.ts`
- Modify: `src/hooks/lobby/use-lobby-round.ts`
- Modify: `src/hooks/lobby/use-lobby-round.test.ts` (new, this hook has none yet)
- Modify: `/Users/gabriellebaquie/Code/Learning/Schools/Ynov/M2/mimicmimicparty/docs/protocole/websocket.md`

**Interfaces:**
- Consumes: `connection.send` (already passed into `useLobbyRound`, see
  `src/hooks/lobby/use-lobby-round.ts:17`).
- Produces: `useLobbyRound(...)` return value gains `onNext: () => void` and
  `onRevealPlayer: (playerId: string) => void`, for Tasks 3 and 4 to wire to buttons/clicks.

- [ ] **Step 1: Write the failing test**

```ts
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyRound } from "./use-lobby-round";

const baseConnection = { status: "open" as const, serverNow: () => Date.now() };

describe("useLobbyRound controls", () => {
  it("onNext envoie next", () => {
    const send = vi.fn(() => true);
    const { result } = renderHook(() =>
      useLobbyRound({ game: null, readyProgress: null, selfId: "a", connection: { ...baseConnection, send } }),
    );
    act(() => result.current.onNext());
    expect(send).toHaveBeenCalledWith({ type: "next" });
  });

  it("onRevealPlayer envoie reveal_player avec le bon joueur", () => {
    const send = vi.fn(() => true);
    const { result } = renderHook(() =>
      useLobbyRound({ game: null, readyProgress: null, selfId: "a", connection: { ...baseConnection, send } }),
    );
    act(() => result.current.onRevealPlayer("bob"));
    expect(send).toHaveBeenCalledWith({ type: "reveal_player", payload: { playerId: "bob" } });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `bun run test use-lobby-round`
Expected: FAIL - `result.current.onNext`/`onRevealPlayer` are not functions.

- [ ] **Step 3: Implement**

In `src/lib/ws/protocol.ts`, mirror the back's PR #69 diff exactly (types only - this file has
no client-side parser to extend):
- `ClientMessage`: add `| { type: "reveal_player"; payload: { playerId: string } }` right
  after `| { type: "next" }`.
- `ErrorCode`: add `| "INVALID_REVEAL_TARGET"` right after `"INVALID_PHASE"`.

In `src/hooks/lobby/use-lobby-round.ts`, add to the returned object:

```ts
onNext: () => send({ type: "next" }),
onRevealPlayer: (playerId: string) => send({ type: "reveal_player", payload: { playerId } }),
```

In `docs/protocole/websocket.md` (parent repo): add the `reveal_player` client message (host
only, `reveal` phase, target already revealed or the next one, triggers a `phase_changed`
with a fresh `deadline`), the `INVALID_REVEAL_TARGET` error code, the note that `round.scores`
in `reveal` holds every already-revealed player even when `revealedPlayerId` points at an
earlier one, and the new `start_game.payload.advance` field with its effect on `reveal`/
`results`' `deadline` (`null` in `"manual"`, in both phases, independently of `reveal_player`/
`next`).

- [ ] **Step 4: Run the test to verify it passes**

Run: `bun run test use-lobby-round`
Expected: PASS.

- [ ] **Step 5: Run the full suite and build**

Run: `bun run check && bun run build && bun run test`
Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add src/lib/ws/protocol.ts src/hooks/lobby/use-lobby-round.ts \
  src/hooks/lobby/use-lobby-round.test.ts
git commit -m "feat: mirror reveal_player in the front protocol, add next/reveal_player senders (SCRUM-433)"
cd /Users/gabriellebaquie/Code/Learning/Schools/Ynov/M2/mimicmimicparty && \
  git add docs/protocole/websocket.md && \
  git commit -m "docs: document reveal_player and the advance mode in the WebSocket protocol"
```

### Task 3: « Suivant » button, correct waiting state in both modes

**Files:**
- Modify: `src/components/custom/round/round-reveal-screen.tsx`
- Modify: `src/components/custom/round/round-reveal-screen.test.tsx`
- Modify: `src/components/custom/round/round-intermission-screen.tsx`
- Modify: `src/components/custom/round/round-intermission-screen.test.tsx`
- Modify: `src/components/custom/lobby/lobby-round-view.tsx`
- Modify: `docs/features/resultat-prise.md`

**Interfaces:**
- Consumes: `round.onNext` (Task 2), `isHost` (already threaded through `LobbyRoundView`,
  `lobby-round-view.tsx:26`).
- Produces: `RoundRevealScreen` and `RoundIntermissionScreen` both gain a
  `hostControls: { onNext: () => void } | null` prop (`null` for a guest) rendered as a
  « Suivant » button; a guest with no timer (`nextStep`/`secondsLeft === null`, phase not
  `finished`) sees "En attente de l'hôte" instead of a countdown.

- [ ] **Step 1: Write the failing tests**

`round-reveal-screen.test.tsx`, new cases alongside the existing ones:

```tsx
it("affiche le bouton Suivant pour l'hôte, qui envoie next", () => {
  const onNext = vi.fn();
  render(<RoundRevealScreen {...defaults} hostControls={{ onNext }} />);
  fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
  expect(onNext).toHaveBeenCalled();
});

it("n'affiche pas de bouton Suivant pour un invité", () => {
  render(<RoundRevealScreen {...defaults} hostControls={null} />);
  expect(screen.queryByRole("button", { name: "Suivant" })).not.toBeInTheDocument();
});
```

`round-intermission-screen.test.tsx`, replacing/extending the existing "shows that the game is
over without a deadline" case - it must now distinguish the two null-deadline situations:

```tsx
it("montre le bouton Suivant à l'hôte en mode manuel, pas 'Partie terminée'", () => {
  const onNext = vi.fn();
  render(
    <RoundIntermissionScreen {...defaults} secondsLeft={null} gameOver={false} hostControls={{ onNext }} />,
  );
  expect(screen.queryByText(/Partie terminée/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
  expect(onNext).toHaveBeenCalled();
});

it("montre 'En attente de l'hôte' à un invité en mode manuel", () => {
  render(<RoundIntermissionScreen {...defaults} secondsLeft={null} gameOver={false} hostControls={null} />);
  expect(screen.getByText(/En attente de l'hôte/)).toBeInTheDocument();
});

it("garde 'Partie terminée' seulement quand la partie est vraiment finie", () => {
  render(<RoundIntermissionScreen {...defaults} secondsLeft={null} gameOver hostControls={null} />);
  expect(screen.getByText(/Partie terminée/)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `bun run test round-reveal-screen round-intermission-screen`
Expected: FAIL - neither component has a `hostControls`/`gameOver` prop yet; the existing
"shows that the game is over without a deadline" test still passes today only because
`gameOver` doesn't exist to disambiguate, which is exactly the bug this task fixes.

- [ ] **Step 3: Implement**

`round-reveal-screen.tsx`: add `hostControls: { onNext: () => void } | null` to the props,
render a "Suivant" `Button` next to the existing `nextStep` badge in `headerButtons` when
`hostControls` is non-null (both modes: in auto it abbreviates the countdown exactly like the
back's existing `next` behaviour, in manual it's the only way to advance).

`round-intermission-screen.tsx`: add `gameOver: boolean` and
`hostControls: { onNext: () => void } | null` to the props. Replace the current
`secondsLeft === null ? "Partie terminée..." : "Prochaine étape..."` ternary with a condition
keyed on `gameOver` instead of `secondsLeft === null`: `gameOver` → "Partie terminée...";
`!gameOver && hostControls` → render the Suivant button instead of text; `!gameOver &&
!hostControls` → "En attente de l'hôte pour continuer.".

`lobby-round-view.tsx`: build `hostControls = isHost ? { onNext: round.onNext } : null` once,
pass it to both `RoundRevealScreen` and the `RoundIntermissionScreen` call; pass
`gameOver={game.phase === "finished"}` to `RoundIntermissionScreen` (the only call site that
can be the real end-of-game case - `skippedFromRound`'s call keeps `gameOver={false}`,
`secondsLeft` is never `null` there today).

- [ ] **Step 4: Run the tests to verify they pass**

Run: `bun run test round-reveal-screen round-intermission-screen`
Expected: PASS.

- [ ] **Step 5: Update the doc**

In `docs/features/resultat-prise.md`: remove the "Limites" bullet "L'hôte ne peut pas encore
passer au reveal suivant...". Add a bullet under the "Écran" section describing the « Suivant »
button (both phases, both modes) and, for guests, "En attente de l'hôte" in manual mode vs the
existing countdown in auto mode.

- [ ] **Step 6: Run the full suite, build, and e2e**

Run: `bun run check && bun run build && bun run test && bun run test:e2e`
Expected: all pass. The existing e2e suite (`e2e/round-reveal.spec.ts`) doesn't yet send
`next`/pick a mode - it keeps passing unchanged since the host controls are additive.

- [ ] **Step 7: Commit**

```bash
git add src/components/custom/round/round-reveal-screen.tsx \
  src/components/custom/round/round-reveal-screen.test.tsx \
  src/components/custom/round/round-intermission-screen.tsx \
  src/components/custom/round/round-intermission-screen.test.tsx \
  src/components/custom/lobby/lobby-round-view.tsx docs/features/resultat-prise.md
git commit -m "feat: add the host's Suivant button and fix the manual-mode waiting state (SCRUM-433)"
```

### Task 4: Click a revealed player to replay their take

**Files:**
- Modify: `src/components/custom/scoreboard/score.tsx`
- Modify: `src/components/custom/scoreboard/score.test.tsx` (new, this component has none yet)
- Modify: `src/components/custom/lobby/lobby-score-players.tsx`
- Modify: `src/components/custom/lobby/lobby-page.tsx`
- Modify: `src/components/custom/lobby/lobby-round-view.tsx`
- Modify: `src/components/custom/round/round-reveal-screen.tsx`
- Modify: `src/components/custom/round/round-reveal-screen.test.tsx`
- Modify: `docs/features/resultat-prise.md`

**Interfaces:**
- Consumes: `round.onRevealPlayer` (Task 2), `ScoreBoardRow.id`/`.roundScore` (already computed
  by `src/lib/lobby/score-board.ts`, unmodified).
- Produces: `ScorePlayer` gains `playerId: string` and `selectable?: boolean`; `Score` gains
  `onSelectPlayer?: (playerId: string) => void`.

- [ ] **Step 1: Write the failing test for `Score`**

```tsx
it("rend un joueur sélectionnable cliquable, et un non sélectionnable comme avant", () => {
  const onSelectPlayer = vi.fn();
  render(
    <Score
      chatEnabled={false}
      onSelectPlayer={onSelectPlayer}
      players={[
        { name: "Alice", score: 10, playerId: "a", selectable: true },
        { name: "Bob", score: 0, playerId: "b", selectable: false },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /Alice/ }));
  expect(onSelectPlayer).toHaveBeenCalledWith("a");
  expect(screen.getByText("Bob").closest("button")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `bun run test score`
Expected: FAIL - `Score` has no `onSelectPlayer` prop, `ScorePlayer` has no `playerId`/
`selectable`.

- [ ] **Step 3: Implement**

`score.tsx`: add `playerId: string` and `selectable?: boolean` to `ScorePlayer`; add
`onSelectPlayer?: (playerId: string) => void` to `ScoreProps`. In the `players.map(...)`, wrap
`Player` in a `<button type="button" aria-label={player.name} onClick={() =>
onSelectPlayer?.(player.playerId)}>` only when `onSelectPlayer && player.selectable`;
otherwise render `Player` exactly as today (no wrapping element, so every non-reveal screen
that uses `Score` - lobby, listening, imitating, final ranking - is visually unaffected).

`lobby-score-players.tsx`: `toScorePlayers(...)` gains a `revealNavigable: boolean` parameter;
each row gets `playerId: row.id` and `selectable: revealNavigable && row.roundScore !== null`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `bun run test score`
Expected: PASS.

- [ ] **Step 5: Write the failing test for the reveal screen's « Précédent » button**

Extend `round-reveal-screen.test.tsx`:

```tsx
it("le bouton Précédent envoie reveal_player pour le joueur précédent", () => {
  const onRevealPlayer = vi.fn();
  render(
    <RoundRevealScreen
      {...defaults}
      hostControls={{ onNext: () => {}, onRevealPlayer, previousPlayerId: "alice" }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Précédent" }));
  expect(onRevealPlayer).toHaveBeenCalledWith("alice");
});

it("pas de bouton Précédent pour le premier joueur révélé", () => {
  render(
    <RoundRevealScreen
      {...defaults}
      hostControls={{ onNext: () => {}, onRevealPlayer: () => {}, previousPlayerId: null }}
    />,
  );
  expect(screen.queryByRole("button", { name: "Précédent" })).not.toBeInTheDocument();
});
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `bun run test round-reveal-screen`
Expected: FAIL - `hostControls.onRevealPlayer`/`.previousPlayerId` aren't read yet, no
"Précédent" button exists.

- [ ] **Step 7: Implement**

`round-reveal-screen.tsx`: extend the `hostControls` prop to
`{ onNext: () => void; onRevealPlayer: (playerId: string) => void; previousPlayerId: string |
null } | null`; render a "Précédent" `Button` next to "Suivant" when `hostControls &&
hostControls.previousPlayerId`, calling `onRevealPlayer(hostControls.previousPlayerId)`. Pass
`onSelectPlayer={hostControls?.onRevealPlayer}` to the `Score` it renders.

`lobby-round-view.tsx`: compute `previousPlayerId` from `revealRound.revealOrder` and
`revealRound.revealedPlayerId` (the id right before it in `revealOrder`, `null` if
`revealedPlayerId` is `revealOrder[0]` or absent) and build `hostControls` for
`RoundRevealScreen` as `isHost ? { onNext: round.onNext, onRevealPlayer: round.onRevealPlayer,
previousPlayerId } : null`; pass `revealNavigable: game.phase === "reveal"` into the
`toScorePlayers(...)` call in `lobby-page.tsx` (threaded down the same way `showRoundResults`
already is).

- [ ] **Step 8: Run the test to verify it passes**

Run: `bun run test round-reveal-screen`
Expected: PASS.

- [ ] **Step 9: Update the doc**

In `docs/features/resultat-prise.md`: add a bullet describing the « Précédent » button and
the clic-sur-joueur, both host-only, both scoped to already-revealed players of the current
round, both sending `reveal_player`.

- [ ] **Step 10: Run the full suite, build, and e2e**

Run: `bun run check && bun run build && bun run test && bun run test:e2e`
Expected: all pass.

- [ ] **Step 11: Commit**

```bash
git add src/components/custom/scoreboard/score.tsx src/components/custom/scoreboard/score.test.tsx \
  src/components/custom/lobby/lobby-score-players.tsx src/components/custom/lobby/lobby-page.tsx \
  src/components/custom/lobby/lobby-round-view.tsx \
  src/components/custom/round/round-reveal-screen.tsx \
  src/components/custom/round/round-reveal-screen.test.tsx docs/features/resultat-prise.md
git commit -m "feat: let the host replay an already-revealed player's take (SCRUM-433)"
```

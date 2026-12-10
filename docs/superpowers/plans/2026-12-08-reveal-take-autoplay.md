# Autoplay de la prise révélée pendant le reveal (SCRUM-432) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lancer automatiquement la lecture de la prise révélée (`round.takeUrl`) à l'entrée de chaque `reveal`, sans casser le bouton « Réécouter » quand le navigateur bloque l'autoplay.

**Architecture:** `RoundRevealScreen` (`src/components/custom/round/round-reveal-screen.tsx`) est déjà remonté à chaque nouveau reveal via sa clé React `${revealRound.id}:${revealRound.revealedPlayerId}` dans `lobby-round-view.tsx`. Ce remontage crée un nouvel `<audio>` (via `useAudioPlayer`) et nettoie l'ancien (`audio.pause()` au cleanup) : il suffit d'ajouter un effet qui appelle `takePlayer.play()` une fois au montage pour obtenir à la fois l'autoplay et l'arrêt automatique au reveal suivant, sans toucher `lobby-round-view.tsx`. Le seul changement de comportement restant est dans `useAudioPlayer` : un `play()` rejeté (politique d'autoplay) ne doit plus faire passer le lecteur en statut `"error"`, sinon le bouton « Réécouter » se désactive.

**Tech Stack:** React 19, TypeScript, Vitest + Testing Library (tests unitaires), Playwright (e2e).

**Spec:** Ticket Jira [SCRUM-432](https://mimicmimicparty.atlassian.net/jira/browse/SCRUM-432).

## Global Constraints

- Branche `feature/SCRUM-432-autoplay-prise-reveal` créée depuis `dev` ; la PR cible `dev`, titre `[SCRUM-432] Jouer automatiquement la prise révélée pendant l'annonce du score`.
- Commits Conventional Commits avec le ticket : `feat: ... (SCRUM-432)`.
- `bun run check` et `bun run test` doivent passer avant tout commit ; `bun run build` doit passer avant de proposer le changement terminé.
- Aucun appel à `errorReporter` (Sentry, `src/lib/sentry.ts`) ne doit être ajouté sur le chemin de rejet de `play()` (rejeté explicitement par le ticket).
- Pas de commentaire sauf pourquoi non évident (règle du `CLAUDE.md` du dépôt).

## Review Focus

- Pas de `takeUrl` (joueur sans prise envoyée) : aucune tentative de lecture automatique, l'écran reste score-only comme avant — testé par la Task 2.
- Navigateur qui bloque l'autoplay (`play()` rejeté, `NotAllowedError` type Safari) : le statut du lecteur ne doit pas passer à `"error"`, donc le bouton « Réécouter » reste actif — testé par la Task 1.
- Passage au reveal suivant pendant que la prise joue : l'ancienne prise doit être explicitement mise en pause (pas seulement laissée tourner en tâche de fond) — testé par la Task 3 (e2e).
- Le son original ne doit jamais se lancer automatiquement, seule la prise révélée — testé par la Task 2.
- Le joueur dont la prise est révélée (`revealedIsSelf: true`) doit aussi entendre sa prise automatiquement, pas seulement les autres — testé par la Task 2.

---

### Task 1: `useAudioPlayer` ne passe plus en erreur quand `play()` est rejeté

**Files:**
- Modify: `src/hooks/audio/use-audio-player.ts:87-89`
- Test: `src/hooks/audio/use-audio-player.test.ts` (nouveau fichier)

**Interfaces:**
- Consumes: rien de nouveau.
- Produces: `play(): void` sur l'objet `AudioPlayer` retourné par `useAudioPlayer` ne change plus jamais `status` en `"error"` suite à un rejet de la promesse de `HTMLMediaElement.play()`. Seul l'évènement DOM `error` (média réellement cassé) met encore `status` à `"error"`. Les tâches suivantes peuvent appeler `play()` sans vérifier `status` après coup pour savoir si l'autoplay a été bloqué.

- [ ] **Step 1: Écrire les tests qui échouent**

```ts
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayer } from "./use-audio-player";

class FakeAudio {
    static instances: FakeAudio[] = [];
    preload = "";
    currentTime = 0;
    duration = 0;
    src: string;
    playResult: Promise<void> = Promise.resolve();
    private listeners: Record<string, (() => void)[]> = {};

    constructor(src: string) {
        this.src = src;
        FakeAudio.instances.push(this);
    }
    addEventListener(type: string, listener: () => void) {
        (this.listeners[type] ??= []).push(listener);
    }
    removeEventListener(type: string, listener: () => void) {
        this.listeners[type] = (this.listeners[type] ?? []).filter((l) => l !== listener);
    }
    dispatch(type: string) {
        for (const listener of this.listeners[type] ?? []) listener();
    }
    play() {
        return this.playResult;
    }
    pause() {}
    load() {}
    removeAttribute() {}
}

beforeEach(() => {
    FakeAudio.instances = [];
    vi.stubGlobal("Audio", FakeAudio);
});

describe("useAudioPlayer autoplay rejection", () => {
    it("does not flip to error when the browser blocks autoplay", async () => {
        const { result } = renderHook(() => useAudioPlayer("take.mp3"));
        const audio = FakeAudio.instances[0];
        audio.playResult = Promise.reject(new DOMException("blocked", "NotAllowedError"));

        await act(async () => {
            result.current.play();
        });

        expect(result.current.status).not.toBe("error");
    });

    it("still flips to error on a genuine media error event", () => {
        const { result } = renderHook(() => useAudioPlayer("take.mp3"));
        const audio = FakeAudio.instances[0];

        act(() => {
            audio.dispatch("error");
        });

        expect(result.current.status).toBe("error");
    });
});
```

- [ ] **Step 2: Lancer les tests et vérifier qu'ils échouent**

Run: `bun run test -- use-audio-player`
Expected: le premier test échoue (`status` vaut `"error"`), le second passe déjà (comportement existant inchangé).

- [ ] **Step 3: Corriger `play` dans `src/hooks/audio/use-audio-player.ts`**

Remplacer le corps du `useCallback` `play` (actuellement `audioRef.current?.play().catch(() => setStatus("error"));`) pour qu'il avale le rejet sans toucher au statut : `audioRef.current?.play().catch(() => {});`.

- [ ] **Step 4: Lancer les tests et vérifier qu'ils passent**

Run: `bun run test -- use-audio-player`
Expected: PASS (les deux tests).

- [ ] **Step 5: Commit**

```bash
git add src/hooks/audio/use-audio-player.ts src/hooks/audio/use-audio-player.test.ts
git commit -m "fix: keep the replay button enabled when autoplay is blocked (SCRUM-432)"
```

---

### Task 2: `RoundRevealScreen` lance la prise révélée au montage

**Files:**
- Modify: `src/components/custom/round/round-reveal-screen.tsx`
- Test: `src/components/custom/round/round-reveal-screen.test.tsx` (nouveau fichier)

**Interfaces:**
- Consumes: `useAudioPlayer(src: string | null): AudioPlayer` (Task 1, signature inchangée), en particulier `AudioPlayer.play(): void`.
- Produces: rien de nouveau exporté ; le composant appelle `takePlayer.play()` une fois par montage quand `takeUrl` n'est pas `null`. Comme `lobby-round-view.tsx` remonte déjà `RoundRevealScreen` à chaque nouveau reveal (clé `${revealRound.id}:${revealRound.revealedPlayerId}`), aucun changement n'est nécessaire dans ce fichier : l'arrêt au reveal suivant vient du cleanup déjà présent dans `useAudioPlayer`.

- [ ] **Step 1: Écrire les tests qui échouent**

```tsx
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AudioPlayer } from "@/hooks/audio/use-audio-player";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import RoundRevealScreen from "./round-reveal-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));
vi.mock("@/hooks/audio/use-audio-peaks", () => ({ useAudioPeaks: () => [] }));
vi.mock("@/hooks/audio/use-audio-player", () => ({ useAudioPlayer: vi.fn() }));

function fakePlayer(): AudioPlayer {
    return {
        status: "idle",
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        play: vi.fn(),
        pause: vi.fn(),
        toggle: vi.fn(),
        stop: vi.fn(),
    };
}

const SOUND_URL = "/sounds/s1.mp3";
const defaults = {
    roundNumber: 2,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
    revealedNickname: "Bob",
    revealedIsSelf: false,
    score: { total: 82, pitch: 88, rhythm: 67 },
    soundUrl: SOUND_URL,
    nextStep: null,
};

describe("RoundRevealScreen autoplay", () => {
    let originalPlayer: AudioPlayer;
    let takePlayer: AudioPlayer;

    beforeEach(() => {
        originalPlayer = fakePlayer();
        takePlayer = fakePlayer();
        vi.mocked(useAudioPlayer).mockImplementation((src) =>
            src === SOUND_URL ? originalPlayer : takePlayer,
        );
    });

    it("plays the revealed take once mounted", () => {
        render(<RoundRevealScreen {...defaults} takeUrl="/takes/p2.mp3" />);

        expect(takePlayer.play).toHaveBeenCalledTimes(1);
        expect(originalPlayer.play).not.toHaveBeenCalled();
    });

    it("does not try to play when there is no take", () => {
        render(<RoundRevealScreen {...defaults} takeUrl={null} />);

        expect(takePlayer.play).not.toHaveBeenCalled();
    });

    it("plays the take even when the revealed player is the current player", () => {
        render(
            <RoundRevealScreen
                {...defaults}
                takeUrl="/takes/p1.mp3"
                revealedIsSelf
                revealedNickname="Alice"
            />,
        );

        expect(takePlayer.play).toHaveBeenCalledTimes(1);
    });
});
```

- [ ] **Step 2: Lancer les tests et vérifier qu'ils échouent**

Run: `bun run test -- round-reveal-screen`
Expected: FAIL (`takePlayer.play` jamais appelé).

- [ ] **Step 3: Ajouter l'effet d'autoplay dans `src/components/custom/round/round-reveal-screen.tsx`**

Importer `useEffect` depuis `react`. Juste après `const takePlayer = useAudioPlayer(takeUrl);`, ajouter un effet qui appelle `takePlayer.play()` quand `takeUrl` n'est pas `null`, avec `[takeUrl, takePlayer.play]` en dépendances (la référence de `play` est stable, elle ne redéclenche pas l'effet).

- [ ] **Step 4: Lancer les tests et vérifier qu'ils passent**

Run: `bun run test -- round-reveal-screen`
Expected: PASS (les trois tests).

- [ ] **Step 5: Commit**

```bash
git add src/components/custom/round/round-reveal-screen.tsx src/components/custom/round/round-reveal-screen.test.tsx
git commit -m "feat: autoplay the revealed take when entering reveal (SCRUM-432)"
```

---

### Task 3: Couverture e2e de l'autoplay et de l'arrêt au reveal suivant

**Files:**
- Modify: `e2e/round-reveal.spec.ts`

**Interfaces:**
- Consumes: le helper existant `openRevealAsHost(page)` et les helpers `phase`/`round`/`send` déjà définis dans ce fichier ; aucun changement à leur signature.
- Produces: rien de nouveau exporté par ce fichier (fichier de test final de la chaîne).

- [ ] **Step 1: Écrire le test qui échoue**

Ajouter en fin de fichier, après le test `"the round results do not count the round twice"` :

```ts
test("the take starts playing automatically and stops when a new reveal begins", async ({ page }) => {
    // Le tsconfig des e2e n'a pas la lib DOM : le script tourne dans la page, en chaîne de caractères.
    await page.addInitScript(`
        (() => {
            window.__playCalls = [];
            window.__pauseCalls = [];
            const originalPlay = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function (...args) {
                window.__playCalls.push(this.src);
                return originalPlay.apply(this, args);
            };
            const originalPause = HTMLMediaElement.prototype.pause;
            HTMLMediaElement.prototype.pause = function (...args) {
                window.__pauseCalls.push(this.src);
                return originalPause.apply(this, args);
            };
        })();
    `);
    const ws = await openRevealAsHost(page);

    await expect
        .poll(() => page.evaluate<string[]>("window.__playCalls || []"))
        .toEqual(expect.arrayContaining([expect.stringContaining(TAKE_URL)]));

    phase(ws, "results", round("r2", 1, { revealOrder: ["p2", "p1"], scores: { p2: 82 } }));

    await expect
        .poll(() => page.evaluate<string[]>("window.__pauseCalls || []"))
        .toEqual(expect.arrayContaining([expect.stringContaining(TAKE_URL)]));
});
```

- [ ] **Step 2: Lancer le test et vérifier qu'il échoue**

Run: `bun run test:e2e -- round-reveal`
Expected: FAIL tant que les Tasks 1 et 2 ne sont pas en place (`__playCalls` vide).

- [ ] **Step 3: Vérifier le test après les Tasks 1 et 2**

Aucun nouveau code de production ici : ce test valide l'intégration des deux tasks précédentes.

- [ ] **Step 4: Lancer le test et vérifier qu'il passe**

Run: `bun run test:e2e -- round-reveal`
Expected: PASS (les quatre tests du fichier).

- [ ] **Step 5: Commit**

```bash
git add e2e/round-reveal.spec.ts
git commit -m "test: cover the reveal take autoplay and stop in e2e (SCRUM-432)"
```

---

### Task 4: Documentation

**Files:**
- Modify: `docs/features/resultat-prise.md`

**Interfaces:** aucune (documentation uniquement).

- [ ] **Step 1: Mettre à jour la section « Écran »**

Dans la puce « Comparaison » (ligne listant `useAudioPlayer`/`useAudioPeaks`), ajouter une puce « Lecture automatique » juste après, qui documente : la prise du joueur révélé démarre seule à l'entrée du reveal (joueur révélé compris), le son original ne démarre jamais seul, et un blocage navigateur (Safari notamment) laisse le bouton « Réécouter » utilisable sans remonter d'erreur Sentry.

- [ ] **Step 2: Retirer la limite obsolète**

Dans la section « Limites », supprimer la puce « La prise n'est pas lue automatiquement au début du reveal : les joueurs lancent la lecture avec « Réécouter ». ».

- [ ] **Step 3: Commit**

```bash
git add docs/features/resultat-prise.md
git commit -m "docs: document the reveal take autoplay (SCRUM-432)"
```

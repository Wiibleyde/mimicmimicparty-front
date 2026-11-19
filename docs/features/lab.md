# Page de test du scoring `/lab` (SCRUM-49)

Page de développement pour affiner le scoring sans lancer de partie : on choisit un son du catalogue, on l'imite, et le score est calculé **localement**, contre la même référence que celle du back en partie. Aucune salle ni WebSocket.

| Fichier                                      | Rôle                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `src/routes/lab.tsx`                         | route mince, rend `LabPage`                                                     |
| `src/components/custom/lab/`                 | `lab-page`, `lab-workspace`, `admin-key-form`, `lab-recorder`, `reference-sound-panel` (clé admin, choix du son, prise, import) |
| `src/hooks/lab/`                             | `use-lab-trial` (essai, score, export / import), `use-lab-sounds` (catalogue et référence), `use-imitation-analysis` (analyse différée de la prise) |
| `src/lib/api/lab.ts`                         | `GET /admin/sounds` (catalogue) et `GET /admin/sounds/{id}/features` (référence) |
| `src/lib/lab/trial.ts`                       | réglages, `scoreLabTrial`, export et lecture d'un essai JSON                    |
| `src/lib/lab/`                               | `admin-key-storage`, `api-error-message`, `download-trial`, `pitch-chart-layout` |
| `src/lib/scoring/`                           | copie de `pitch.ts`, `rhythm.ts` et `take.ts` du back                           |
| `src/components/custom/lab/lab-pitch-chart.tsx`  | superposition des courbes de pitch et des attaques                              |
| `src/components/custom/lab/lab-score-panel.tsx`  | score global, sous-scores et détails                                            |
| `src/components/custom/lab/lab-params-panel.tsx` | réglages appliqués à chaud                                                      |

## Accès

La page n'apparaît dans aucun menu. Elle demande la valeur de `ADMIN_API_KEY` du back : le catalogue et les features de référence ne sont servis que par les routes admin (voir `docs/features/sounds.md` du repo back). Cette clé autorise aussi l'ajout et la modification des sons : elle est gardée dans le `sessionStorage` de l'onglet (`lab-admin-key`), effacée à sa fermeture, et jamais dans le `localStorage`. « Oublier la clé » l'efface tout de suite. Sans `ADMIN_API_KEY` configurée sur le back, la page l'indique (404 `NOT_FOUND`) ; une clé fausse donne « Clé admin refusée. ».

En local avec le compose, ajouter `ADMIN_API_KEY=<clé>` dans `mimicmimicparty-back/.env`, puis relancer le service `back`.

## Déroulé

1. Choix d'un son (actifs et inactifs, avec leur durée) : la page charge ses features de référence et peut le jouer (« Écouter le son »).
2. La prise réutilise l'écran et les hooks de la partie (`TakeScreen`, `useTakeRecording`) : même micro brut, même durée maximale (durée du son arrondie à la seconde supérieure, comme en partie), même capture PCM.
3. La capture est analysée par `extractImitationFeatures`, comme en partie (rééchantillonnage à 16 kHz, pitch à 20 ms).
4. `scoreLabTrial` calcule `scoreTake` (score affiché en jeu) et le détail de `scorePitch` (transposition, erreur moyenne) et `scoreRhythm` (décalage global, avance / retard moyen, attaques appariées, manquées, en trop).
5. « Nouvel essai » relance une prise sur le même son, avec les mêmes réglages.

## Courbes

Le graphique superpose le pitch de la référence et celui de l'imitation (demi-tons MIDI, une courbe coupée sur les trames non voisées) et les attaques en traits verticaux (pleins pour la référence, pointillés pour l'imitation). L'imitation est recalée comme le score la voit : décalée de `shiftMs` (décalage retenu par le rythme) et transposée de `shiftSemitones` (transposition retenue par la mélodie). Le score de pitch étire en plus les deux contours sur 100 points : une imitation plus lente ou plus rapide reste décalée sur le graphique alors qu'elle n'est pas pénalisée.

## Réglages

Appliqués à chaud, sans refaire la prise : le seuil de clarté relance l'analyse 150 ms après le dernier changement du curseur. « Valeurs du jeu » remet ceux de la partie, sauf le seuil de clarté d'un essai importé. L'export écrit le seuil avec lequel l'imitation a réellement été analysée. Un fichier importé dont les réglages sont hors bornes (tolérance ou pente nulle ou négative, seuil hors de ]0, 1[) est refusé.

| Réglage                   | Paramètre                                | Jeu       |
| ------------------------- | ---------------------------------------- | --------- |
| Pente du score de mélodie | `maxErrorSemitones` de `scorePitch`      | 3         |
| Tolérance du rythme       | `toleranceMs` de `scoreRhythm`           | 120 ms    |
| Seuil de clarté           | `yinThreshold` de `extractFeatures` (YIN) | 0,1       |

Le seuil de clarté relance l'analyse de la capture PCM, gardée en mémoire jusqu'au prochain essai. Il ne s'applique qu'à l'imitation : la référence vient du back, calculée à 0,1. Le changer en partie demanderait de recalculer les références (voir `scoring.md` du repo back).

## Export et import d'un essai

« Exporter l'essai (JSON) » télécharge :

```json
{
  "version": 1,
  "recordedAt": "2026-11-19T12:00:00.000Z",
  "sound": { "id": "…", "name": "Bruh" },
  "params": { "maxErrorSemitones": 3, "toleranceMs": 120, "yinThreshold": 0.1 },
  "reference": { "version": 1, "sampleRate": 16000, "hopMs": 10, "…": "…" },
  "imitation": { "version": 1, "sampleRate": 16000, "hopMs": 20, "…": "…" },
  "score": { "total": 30, "pitch": 0, "rhythm": 100 }
}
```

`imitation` est calculée avec le `yinThreshold` de `params`. L'essai se suffit à lui-même : un test de non-régression du scoring (front ou back) peut vérifier `scoreTake(reference, imitation, { pitch: { maxErrorSemitones }, rhythm: { toleranceMs } })` contre `score`.

« Importer un essai » relit un tel fichier (`parseLabTrial` refuse une autre `version` ou un fichier incomplet) : référence, imitation et réglages sont ceux du fichier, les réglages restent modifiables, sauf le seuil de clarté (l'audio n'est pas dans le fichier).

## Copie du scoring

`src/lib/scoring/pitch.ts`, `rhythm.ts` et `take.ts` sont des copies du back, comme `sound-features.ts` (voir [analyse-imitation.md](analyse-imitation.md#même-extraction-que-la-référence)) : seule la ligne d'import de `SoundFeatures` diffère, `diff -w` le vérifie. Toute modification se fait dans les deux repos. `src/lib/scoring/scoring.test.ts` compare les scores à ceux du back, enregistrés dans `src/test/fixtures/scores.json` (toutes les paires des trois signaux de test, réglages du jeu et réglages stricts, plus l'extraction avec un seuil de clarté de 0,3). Pour régénérer le fichier depuis le repo back :

```sh
FRONT=../mimicmimicparty-front bun -e 'import { writeFileSync } from "node:fs";
const front = process.env.FRONT;
const { extractFeatures } = await import("./src/game/scoring/features.ts");
const { scorePitch } = await import("./src/game/scoring/pitch.ts");
const { scoreRhythm } = await import("./src/game/scoring/rhythm.ts");
const { scoreTake } = await import("./src/game/scoring/take.ts");
const { featureSignals } = await import(`${front}/src/test/feature-signals.ts`);
const features = Object.fromEntries(featureSignals().map((s) => [s.name, extractFeatures(s.samples, s.sampleRate)]));
const options = { default: {}, strict: { pitch: { maxErrorSemitones: 1 }, rhythm: { toleranceMs: 40 } } };
const scores = [];
for (const reference of Object.keys(features)) for (const imitation of Object.keys(features)) for (const [name, o] of Object.entries(options)) {
  const r = features[reference], i = features[imitation];
  scores.push({ reference, imitation, options: name, take: scoreTake(r, i, o), pitch: scorePitch(r, i, o.pitch), rhythm: scoreRhythm(r, i, o.rhythm) });
}
const noisy = featureSignals().find((s) => s.name === "noisy-glide-44k");
const clarity = extractFeatures(noisy.samples, noisy.sampleRate, { yinThreshold: 0.3 });
writeFileSync(`${front}/src/test/fixtures/scores.json`, JSON.stringify({ options, scores, clarity }) + "\n");'
```

Puis `bunx biome format --write src/test/fixtures/scores.json` dans le repo front.

## Tests

- `src/lib/scoring/scoring.test.ts` : parité avec le back (voir ci-dessus).
- `src/lib/lab/trial.test.ts` : score identique au jeu avec les réglages du jeu, plus bas avec des réglages stricts, export rejouable, import et refus d'un fichier invalide.
- `src/components/custom/lab/lab-pitch-chart.test.tsx` : courbes coupées sur les trames non voisées, imitation recalée sur la référence.
- `e2e/lab.spec.ts` (back simulé, faux micro) : clé envoyée en `Bearer`, prise, score, réglage à chaud, export puis import du fichier ; clé refusée.

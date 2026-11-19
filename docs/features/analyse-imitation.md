# Analyse de l'imitation (SCRUM-46)

À la fin de la prise, le front transforme la capture du micro (voir `capture-micro.md`) en features : contour de pitch et attaques (onsets). Ce sont elles, et pas l'audio, qui partent au back dans `imitation_submitted` pour le calcul du score.

| Fichier                        | Rôle                                                                      |
| ------------------------------ | ------------------------------------------------------------------------- |
| `src/lib/sound-features.ts`    | `extractFeatures(samples, sampleRate)` : copie de l'extraction du back    |
| `src/lib/imitation-features.ts` | `extractImitationFeatures(capture)` et `imitationSubmittedMessage(...)` |

## Même extraction que la référence

Le back calcule les features de référence de chaque son à l'import (`src/game/scoring/features.ts` du repo back). Pour que l'imitation soit comparée à la référence sur les mêmes bases, le front applique **exactement le même algorithme** : rééchantillonnage à 16 kHz, pitch par YIN (fenêtre de 25 ms, 60 à 2000 Hz) en demi-tons MIDI arrondis au centième, attaques par flux d'énergie, trames de 10 ms.

`src/lib/sound-features.ts` est une copie de ce fichier et **doit rester synchronisé** avec lui : toute modification se fait dans les deux repos. Le test `src/lib/sound-features.test.ts` le vérifie : trois signaux déterministes (`src/test/feature-signals.ts`, à 48 kHz, 44,1 kHz bruité et 12 kHz) doivent donner exactement les features calculées par le back, enregistrées dans `src/test/fixtures/sound-features.json`.

Après une modification de l'extraction côté back, régénérer ce fichier depuis le repo back, les deux repos étant côte à côte :

```sh
bun -e 'import { writeFileSync } from "node:fs";
const { extractFeatures } = await import("./src/game/scoring/features.ts");
const { featureSignals } = await import("../front/src/test/feature-signals.ts");
const out = Object.fromEntries(featureSignals().map((s) => [s.name, extractFeatures(s.samples, s.sampleRate)]));
writeFileSync("../front/src/test/fixtures/sound-features.json", JSON.stringify(out) + "\n");'
```

Puis, dans le repo front, `bunx biome format --write src/test/fixtures/sound-features.json` pour que le fichier passe `biome ci`.

## Features envoyées

`extractImitationFeatures({ samples, sampleRate })` :

- coupe la capture à 16 s (`MAX_IMITATION_DURATION_MS`, limite `takeMaxDurationMs` du back) ;
- analyse à 10 ms, comme la référence, puis ne garde qu'une trame de pitch sur deux : `hopMs` vaut 20. Les attaques, en ms, sont inchangées. Le back compare une imitation à 20 ms à une référence à 10 ms sans rééchantillonnage (voir `scoring.md` du repo back) ;
- renvoie `null` pour une capture vide (aucun son reçu) : rien n'est envoyé, le back compte la prise comme non soumise (score 0). Des features de durée nulle seraient de toute façon rejetées (`INVALID_MESSAGE`).

Le format respecte le schéma validé par le back (`features-schema.ts`) : au plus `floor(durationMs / hopMs) + 1` valeurs de pitch, attaques croissantes, espacées d'au moins 50 ms et inférieures à `durationMs`.

## Taille du message

Au-delà de 16 Kio (`wsPayloadMaxBytes`), le back ferme la connexion WebSocket. Le message est borné bien en dessous : même pour une prise de 16 s avec 801 valeurs de pitch à `127.99` et une attaque toutes les 50 ms, il fait moins de 8 Kio (test dans `imitation-features.test.ts`). Une vraie prise de 5 s fait environ 2 Ko, une de 15 s environ 5 Ko.

## Alignement dans le temps

Les attaques sont relatives au premier échantillon de la capture. Le score n'a pas besoin de plus : le score de rythme cherche lui-même le décalage global entre attaques chantées et attendues, et le contour de pitch est étiré sur 100 points avant comparaison (voir `scoring.md` du repo back). `startTime` de la capture reste disponible si un affichage doit un jour placer l'imitation sur la timeline du son.

## Performance

L'extraction tourne sur le thread principal, une fois à la fin de la prise : environ 130 ms pour 5 s de capture et 350 ms pour 15 s (Node, PC portable). Sur un téléphone d'entrée de gamme, compter 3 à 5 fois plus. Si ce délai gêne, la déplacer dans un Web Worker.

## Envoi

Pas encore branché : `/take` est une maquette sans manche ni WebSocket. Avec les écrans de jeu (SCRUM-121), à la fin de la prise :

1. envoyer le fichier audio en HTTP (`POST /rooms/{code}/rounds/{roundId}/take`, voir `prise-joueur.md`) ;
2. `send(imitationSubmittedMessage(roundId, features))` avec les features de `extractImitationFeatures(capture)`.

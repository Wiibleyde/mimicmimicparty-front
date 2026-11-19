import { describe, expect, it } from "vitest";
import { extractFeatures } from "@/lib/sound-features";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { featureSignals } from "@/test/feature-signals";
import expected from "@/test/fixtures/scores.json";
import features from "@/test/fixtures/sound-features.json";
import { scorePitch } from "./pitch";
import { scoreRhythm } from "./rhythm";
import { scoreTake } from "./take";

const reference = features as Record<string, SoundFeatures>;
const options = expected.options as Record<string, Parameters<typeof scoreTake>[2]>;

describe("scoring copied from the back", () => {
    it.each(expected.scores)(
        "scores $imitation against $reference ($options) like the back",
        ({ reference: referenceName, imitation, options: optionName, take, pitch, rhythm }) => {
            const ref = reference[referenceName];
            const imi = reference[imitation];
            const option = options[optionName] ?? {};

            expect(scoreTake(ref, imi, option)).toEqual(take);
            expect(scorePitch(ref, imi, option.pitch)).toEqual(pitch);
            expect(scoreRhythm(ref, imi, option.rhythm)).toEqual(rhythm);
        },
    );

    it("applies the clarity threshold like the back", () => {
        const noisy = featureSignals().find((signal) => signal.name === "noisy-glide-44k");
        if (!noisy) throw new Error("missing signal");

        expect(extractFeatures(noisy.samples, noisy.sampleRate, { yinThreshold: 0.3 })).toEqual(
            expected.clarity,
        );
    });
});

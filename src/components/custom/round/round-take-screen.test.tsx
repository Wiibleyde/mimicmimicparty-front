import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundTakeScreen from "./round-take-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

vi.mock("@/hooks/take/use-take-recording", () => ({
    useTakeRecording: () => ({
        status: "idle",
        elapsedSeconds: 0,
        capture: null,
        pitchTrack: { push: vi.fn(), points: () => [] },
        waveform: [],
        errorMessage: null,
        starting: false,
        onStart: vi.fn(),
        onStop: vi.fn(),
    }),
}));

describe("RoundTakeScreen", () => {
    it("shows the take screen for the current round", () => {
        render(
            <RoundTakeScreen
                roomCode="12345"
                roundNumber={2}
                roundTotal={3}
                maxSeconds={15}
                deadline={null}
                serverNow={Date.now}
                players={[{ name: "Toi", score: 0 }]}
                sound={null}
                showReferencePitch
                onImitation={{ onAudio: vi.fn(), onFeatures: vi.fn() }}
            />,
        );

        expect(screen.getByRole("button", { name: "Commencer la prise" })).toBeInTheDocument();
    });
});

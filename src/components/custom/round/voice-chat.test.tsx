import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VoiceOpenContext } from "@/hooks/voice/voice-open-context";
import VoiceChat from "./voice-chat";

const renderIn = (open: boolean | null | undefined) =>
    render(
        <VoiceOpenContext value={open}>
            <VoiceChat enabled={false} description="Chat coupé pendant la roue." />
        </VoiceOpenContext>,
    );

describe("VoiceChat", () => {
    it("disappears when the room has no voice chat", () => {
        const { container } = renderIn(null);
        expect(container).toBeEmptyDOMElement();
    });

    it("gives the reason of the screen while closed", () => {
        renderIn(false);
        expect(screen.getByText("Chat coupé pendant la roue.")).toBeInTheDocument();
    });

    it("says it is open when the room opened it, whatever the screen says", () => {
        renderIn(true);
        expect(screen.getByText(/Ouvert à tous/)).toBeInTheDocument();
    });

    it("keeps its own state outside a room", () => {
        renderIn(undefined);
        expect(screen.getByText("Chat coupé pendant la roue.")).toBeInTheDocument();
    });
});

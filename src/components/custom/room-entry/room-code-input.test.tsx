import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import RoomCodeInput from "./room-code-input";

function Harness({ initial = "" }: { initial?: string }) {
    const [value, setValue] = useState(initial);
    return (
        <>
            <RoomCodeInput id="code" value={value} onChange={setValue} />
            <output data-testid="value">{value}</output>
        </>
    );
}

describe("RoomCodeInput", () => {
    it("accepts digits", async () => {
        render(<Harness />);
        await userEvent.type(screen.getByRole("textbox"), "12345");
        expect(screen.getByTestId("value")).toHaveTextContent("12345");
    });

    it("ignores non-digit characters", async () => {
        render(<Harness />);
        await userEvent.type(screen.getByRole("textbox"), "a1b2");
        expect(screen.getByTestId("value")).toHaveTextContent("12");
    });

    it("stops at five digits", async () => {
        render(<Harness />);
        await userEvent.type(screen.getByRole("textbox"), "1234567");
        expect(screen.getByTestId("value")).toHaveTextContent("12345");
    });
});

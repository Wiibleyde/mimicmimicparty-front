import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSoundFileField } from "./use-sound-file-field";

const file = (name: string) => new File([new Uint8Array(10)], name);

describe("useSoundFileField", () => {
    it("retient un fichier valide et le signale", () => {
        const onChosen = vi.fn();
        const { result } = renderHook(() => useSoundFileField(onChosen));
        act(() => result.current.choose(file("chevre.mp3")));
        expect(result.current.file?.name).toBe("chevre.mp3");
        expect(result.current.error).toBeNull();
        expect(onChosen).toHaveBeenCalledOnce();
    });

    it("un fichier refusé remplace le précédent", () => {
        const onChosen = vi.fn();
        const { result } = renderHook(() => useSoundFileField(onChosen));
        act(() => result.current.choose(file("chevre.mp3")));
        act(() => result.current.choose(file("notes.txt")));
        expect(result.current.file).toBeNull();
        expect(result.current.error).toContain("Formats");
        expect(onChosen).toHaveBeenCalledOnce();
    });

    it("reset vide le fichier et l'erreur", () => {
        const { result } = renderHook(() => useSoundFileField(vi.fn()));
        act(() => result.current.choose(file("notes.txt")));
        act(() => result.current.reset());
        expect(result.current.file).toBeNull();
        expect(result.current.error).toBeNull();
    });
});

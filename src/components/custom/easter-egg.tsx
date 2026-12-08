import { useEffect, useState } from "react";

const CORNER_SIZE_PX = 80;

const EasterEgg = () => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const openOnTrigger = (event: MouseEvent) => {
            const isInTopRightCorner =
                event.clientX >= window.innerWidth - CORNER_SIZE_PX &&
                event.clientY <= CORNER_SIZE_PX;
            if (!event.ctrlKey || !isInTopRightCorner) return;
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(true);
        };
        window.addEventListener("click", openOnTrigger, { capture: true });
        window.addEventListener("contextmenu", openOnTrigger, { capture: true });
        return () => {
            window.removeEventListener("click", openOnTrigger, { capture: true });
            window.removeEventListener("contextmenu", openOnTrigger, { capture: true });
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <button
            type="button"
            aria-label="Fermer"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-100 flex cursor-pointer items-center justify-center bg-black/70"
        >
            <img
                src="/easter-egg/rickroll.gif"
                alt="Never gonna give you up"
                className="max-h-[80vh] max-w-[90vw] rounded-base border-2 border-border shadow-shadow"
            />
            <audio src="/easter-egg/rickroll.mp3" autoPlay loop>
                <track kind="captions" />
            </audio>
        </button>
    );
};

export default EasterEgg;

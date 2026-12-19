import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type ConfirmButtonProps = {
    label: string;
    target: string;
    disabled: boolean;
    onConfirm: () => void;
};

const ConfirmButton = ({ label, target, disabled, onConfirm }: ConfirmButtonProps) => {
    const mainButtonRef = useRef<HTMLButtonElement>(null);
    const [confirming, setConfirming] = useState(false);

    const advance = () => {
        setConfirming(!confirming);
        if (confirming) onConfirm();
    };
    const cancel = () => {
        setConfirming(false);
        mainButtonRef.current?.focus();
    };

    return (
        <>
            <Button
                ref={mainButtonRef}
                size="xs"
                variant={confirming ? "default" : "neutral"}
                aria-label={
                    confirming
                        ? `Confirmer : ${label.toLowerCase()} ${target}`
                        : `${label} ${target}`
                }
                disabled={disabled}
                onClick={advance}
            >
                {confirming ? "Confirmer" : label}
            </Button>
            {confirming && (
                <Button size="xs" variant="neutral" onClick={cancel}>
                    Annuler
                </Button>
            )}
        </>
    );
};

export default ConfirmButton;

import { useState } from "react";
import { Button } from "@/components/ui/button";

type ConfirmButtonProps = {
    label: string;
    target: string;
    disabled: boolean;
    onConfirm: () => void;
};

const ConfirmButton = ({ label, target, disabled, onConfirm }: ConfirmButtonProps) => {
    const [confirming, setConfirming] = useState(false);

    if (!confirming) {
        return (
            <Button
                size="xs"
                variant="neutral"
                aria-label={`${label} ${target}`}
                disabled={disabled}
                onClick={() => setConfirming(true)}
            >
                {label}
            </Button>
        );
    }
    return (
        <>
            <Button
                size="xs"
                autoFocus
                aria-label={`Confirmer : ${label.toLowerCase()} ${target}`}
                disabled={disabled}
                onClick={() => {
                    setConfirming(false);
                    onConfirm();
                }}
            >
                Confirmer
            </Button>
            <Button size="xs" variant="neutral" onClick={() => setConfirming(false)}>
                Annuler
            </Button>
        </>
    );
};

export default ConfirmButton;

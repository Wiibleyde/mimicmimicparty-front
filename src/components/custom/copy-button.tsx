import { useState } from "react";
import { Button } from "@/components/ui/button";

const COPIED_LABEL_DURATION_MS = 1500;

type CopyButtonProps = {
    value: string;
    label: string;
};

const CopyButton = ({ value, label }: CopyButtonProps) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), COPIED_LABEL_DURATION_MS);
        } catch {
            // Presse-papiers indisponible (permission refusée, contexte non sécurisé) : rien à afficher.
        }
    };

    return (
        <Button type="button" variant="neutral" size="sm" onClick={handleCopy}>
            {copied ? "Copié !" : label}
        </Button>
    );
};

export default CopyButton;

import type { ChangeEvent } from "react";
import { Button } from "@/components/ui/button";

type ImportTrialButtonProps = {
    onImport: (file: File) => void;
};

const ImportTrialButton = ({ onImport }: ImportTrialButtonProps) => {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) onImport(file);
    };

    return (
        <Button
            variant="neutral"
            size="sm"
            nativeButton={false}
            render={
                // biome-ignore lint/a11y/noLabelWithoutControl: le contrôle est l'input fichier caché ci-dessous.
                <label />
            }
        >
            Importer un essai
            <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={handleChange}
            />
        </Button>
    );
};

export default ImportTrialButton;

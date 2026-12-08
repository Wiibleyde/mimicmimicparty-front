import { useId } from "react";
import ColorPicker from "@/components/custom/color-picker";
import type { PlayerColorId } from "@/lib/player-colors";

type ColorFieldProps = {
    value: PlayerColorId;
    onChange: (color: PlayerColorId) => void;
    trimmedPseudo: string;
    takenColors?: readonly PlayerColorId[];
    error?: string | null;
};

const ColorField = ({ value, onChange, trimmedPseudo, takenColors, error }: ColorFieldProps) => {
    const labelId = useId();

    return (
        <div className="flex flex-col gap-2">
            <span id={labelId} className="font-sans text-base font-bold">
                Ta couleur
            </span>
            <ColorPicker
                value={value}
                onChange={onChange}
                initial={trimmedPseudo.charAt(0).toUpperCase()}
                takenColors={takenColors}
                aria-labelledby={labelId}
            />
            {error ? (
                <p className="text-sm font-medium text-main">{error}</p>
            ) : (
                takenColors &&
                takenColors.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                        Les couleurs marquées × sont déjà prises dans la salle.
                    </p>
                )
            )}
        </div>
    );
};

export default ColorField;

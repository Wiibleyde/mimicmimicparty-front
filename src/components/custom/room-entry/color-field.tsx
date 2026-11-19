import { useId } from "react";
import ColorPicker, { type PlayerColorId } from "@/components/custom/color-picker";

type ColorFieldProps = {
    value: PlayerColorId;
    onChange: (color: PlayerColorId) => void;
    trimmedPseudo: string;
};

const ColorField = ({ value, onChange, trimmedPseudo }: ColorFieldProps) => {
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
                aria-labelledby={labelId}
            />
        </div>
    );
};

export default ColorField;

import { useId } from "react";
import { PLAYER_COLORS, type PlayerColorId } from "@/lib/player-colors";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
    value: PlayerColorId;
    onChange: (value: PlayerColorId) => void;
    initial: string;
    takenColors?: readonly PlayerColorId[];
    "aria-labelledby"?: string;
}

const ColorPicker = ({
    value,
    onChange,
    initial,
    takenColors = [],
    "aria-labelledby": labelledBy,
}: ColorPickerProps) => {
    const groupName = useId();

    return (
        <div
            role="radiogroup"
            aria-labelledby={labelledBy}
            className="flex justify-between gap-1 sm:justify-start sm:gap-2.5"
        >
            {PLAYER_COLORS.map((color) => {
                const selected = color.id === value;
                const taken = takenColors.includes(color.id);
                return (
                    <label
                        key={color.id}
                        className={taken ? "cursor-not-allowed" : "cursor-pointer"}
                        title={taken ? `${color.label} : déjà prise` : color.label}
                    >
                        <input
                            type="radio"
                            name={groupName}
                            value={color.id}
                            checked={selected}
                            disabled={taken}
                            onChange={() => onChange(color.id)}
                            aria-label={taken ? `${color.label} (déjà prise)` : color.label}
                            className="peer sr-only"
                        />
                        <span
                            className={cn(
                                "flex size-8 items-center justify-center rounded-full border-border font-bold text-base text-foreground transition-transform sm:size-9 peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2",
                                color.className,
                                selected ? "border-4" : "border-2",
                                taken ? "opacity-25" : "hover:scale-110",
                            )}
                        >
                            {selected ? initial : taken ? "×" : null}
                        </span>
                    </label>
                );
            })}
        </div>
    );
};

export default ColorPicker;

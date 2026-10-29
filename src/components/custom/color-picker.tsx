import { useId } from "react";
import { cn } from "@/lib/utils";

export const PLAYER_COLORS = [
    { id: "chart-1", className: "bg-chart-1" },
    { id: "chart-2", className: "bg-chart-2" },
    { id: "chart-3", className: "bg-chart-3" },
    { id: "chart-4", className: "bg-chart-4" },
    { id: "chart-5", className: "bg-chart-5" },
] as const;

export type PlayerColorId = (typeof PLAYER_COLORS)[number]["id"];

export const playerColorClassName = (color: PlayerColorId) =>
    PLAYER_COLORS.find((c) => c.id === color)?.className ?? "bg-chart-1";

interface ColorPickerProps {
    value: PlayerColorId;
    onChange: (value: PlayerColorId) => void;
    initial: string;
    "aria-labelledby"?: string;
}

const ColorPicker = ({
    value,
    onChange,
    initial,
    "aria-labelledby": labelledBy,
}: ColorPickerProps) => {
    const groupName = useId();

    return (
        <div role="radiogroup" aria-labelledby={labelledBy} className="flex gap-2.5">
            {PLAYER_COLORS.map((color) => {
                const selected = color.id === value;
                return (
                    <label key={color.id} className="cursor-pointer">
                        <input
                            type="radio"
                            name={groupName}
                            value={color.id}
                            checked={selected}
                            onChange={() => onChange(color.id)}
                            aria-label={color.id}
                            className="peer sr-only"
                        />
                        <span
                            className={cn(
                                "flex size-9 items-center justify-center rounded-full border-border font-bold text-base text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2",
                                color.className,
                                selected ? "border-4" : "border-2",
                            )}
                        >
                            {selected ? initial : null}
                        </span>
                    </label>
                );
            })}
        </div>
    );
};

export default ColorPicker;

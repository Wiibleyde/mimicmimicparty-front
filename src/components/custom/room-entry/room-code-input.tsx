import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ROOM_CODE_LENGTH } from "@/lib/room-entry/limits";
import { cn } from "@/lib/utils";

const ROOM_CODE_PATTERN = "^[0-9]*$";

type RoomCodeInputProps = {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
    disabled?: boolean;
};

const RoomCodeInput = ({ id, value, onChange, error = false, disabled }: RoomCodeInputProps) => {
    return (
        <InputOTP
            id={id}
            inputMode="numeric"
            maxLength={ROOM_CODE_LENGTH}
            pattern={ROOM_CODE_PATTERN}
            value={value}
            onChange={onChange}
            disabled={disabled}
        >
            <InputOTPGroup className="gap-2 md:gap-2.5">
                {Array.from({ length: ROOM_CODE_LENGTH }, (_, index) => (
                    <InputOTPSlot
                        // biome-ignore lint/suspicious/noArrayIndexKey: positions fixes, jamais réordonnées
                        key={index}
                        index={index}
                        className={cn(
                            "h-16 w-[60px] font-grotesque text-[32px] font-bold leading-[1.15] tracking-[-0.16px] md:h-[72px] md:w-16",
                            error && "border-[3px] border-main",
                        )}
                    />
                ))}
            </InputOTPGroup>
        </InputOTP>
    );
};

export default RoomCodeInput;

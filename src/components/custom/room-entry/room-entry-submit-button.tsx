import { Button } from "@/components/ui/button";

type RoomEntrySubmitButtonProps = {
    disabled: boolean;
    children: React.ReactNode;
};

const RoomEntrySubmitButton = ({ disabled, children }: RoomEntrySubmitButtonProps) => (
    <Button type="submit" className="w-full text-base" disabled={disabled}>
        {children}
    </Button>
);

export default RoomEntrySubmitButton;

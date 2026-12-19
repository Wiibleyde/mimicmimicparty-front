import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useLeaveRoom } from "@/hooks/lobby/leave-room-context";

type LeaveButtonProps = Pick<ComponentProps<typeof Button>, "variant" | "className">;

const LeaveButton = ({ variant = "neutral", className }: LeaveButtonProps) => {
    const leaveRoom = useLeaveRoom();
    return (
        <Button
            variant={variant}
            size="sm"
            className={className}
            nativeButton={false}
            onClick={(event) => {
                const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
                if (!opensNewTab) leaveRoom();
            }}
            render={<Link to="/" />}
        >
            <LogOut aria-hidden />
            <span className="max-sm:sr-only">Quitter</span>
        </Button>
    );
};

export default LeaveButton;

import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type LeaveButtonProps = Pick<ComponentProps<typeof Button>, "variant" | "className">;

const LeaveButton = ({ variant = "neutral", className }: LeaveButtonProps) => (
    <Button
        variant={variant}
        size="sm"
        className={className}
        nativeButton={false}
        render={<Link to="/" />}
    >
        Quitter
    </Button>
);

export default LeaveButton;

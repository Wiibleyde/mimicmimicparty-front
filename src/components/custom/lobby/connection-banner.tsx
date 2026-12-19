import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type ConnectionBannerProps = {
    title: string;
    detail: string;
    actionLabel: string;
    onAction: () => void;
    children?: ReactNode;
};

const ConnectionBanner = ({
    title,
    detail,
    actionLabel,
    onAction,
    children,
}: ConnectionBannerProps) => (
    <div
        role="status"
        className="fixed inset-x-5 top-5 z-50 flex items-center gap-3 rounded-base border-2 border-border bg-chart-2 py-3 pr-3 pl-4 shadow-shadow lg:inset-x-auto lg:left-1/2 lg:w-full lg:max-w-140 lg:-translate-x-1/2"
    >
        {children}
        <div className="flex min-w-0 flex-1 flex-col text-foreground">
            <p className="font-bold text-base">{title}</p>
            <p className="text-sm">{detail}</p>
        </div>
        <Button type="button" size="sm" variant="neutral" onClick={onAction}>
            {actionLabel}
        </Button>
    </div>
);

export default ConnectionBanner;

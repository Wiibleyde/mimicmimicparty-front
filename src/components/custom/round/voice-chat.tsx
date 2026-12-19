import { cva, type VariantProps } from "class-variance-authority";
import { Mic } from "lucide-react";
import { useContext } from "react";
import { Card } from "@/components/ui/card";
import { VoiceOpenContext } from "@/hooks/voice/voice-open-context";
import { cn } from "@/lib/utils";

const voiceChatVariants = cva(
    "flex-row items-center gap-2.5 px-3 py-2.5 text-foreground shadow-none!",
    {
        variants: {
            state: {
                enabled: "bg-chart-4",
                disabled: "bg-chart-1",
            },
        },
        defaultVariants: {
            state: "enabled",
        },
    },
);

const DEFAULT_DESCRIPTION = {
    enabled: "Ouvert à tous. Il se coupe pendant chaque prise.",
    disabled: "Coupé : tout le monde t'écoute.",
} as const;

const COMPACT_DESCRIPTION = {
    enabled: "Chat vocal ouvert. Il se coupe pendant chaque prise.",
    disabled: "Chat vocal coupé : tout le monde t'écoute.",
} as const;

type VoiceChatState = NonNullable<VariantProps<typeof voiceChatVariants>["state"]>;

interface VoiceChatProps {
    enabled: boolean;
    description?: string;
    compact?: boolean;
    className?: string;
}

const VoiceChat = ({ enabled, description, compact = false, className }: VoiceChatProps) => {
    const roomVoiceOpen = useContext(VoiceOpenContext);
    if (roomVoiceOpen === null) return null;
    const state: VoiceChatState = (roomVoiceOpen ?? enabled) ? "enabled" : "disabled";
    const defaultText = (compact ? COMPACT_DESCRIPTION : DEFAULT_DESCRIPTION)[state];

    return (
        <Card className={cn(voiceChatVariants({ state }), className)}>
            <Mic className={cn("shrink-0", compact ? "size-5" : "size-5.5")} aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
                {!compact && (
                    <span className="font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] whitespace-nowrap uppercase">
                        Chat vocal
                    </span>
                )}
                <span className="text-sm leading-[1.45] font-medium">
                    {roomVoiceOpen ? defaultText : (description ?? defaultText)}
                </span>
            </div>
        </Card>
    );
};

export default VoiceChat;

import { EyeOff, type LucideIcon, Megaphone, Mic, Waypoints } from "lucide-react";
import type { GameModeId } from "@/lib/ws/protocol";

export const GAME_MODE_ICONS: Record<GameModeId, LucideIcon> = {
    classic: Mic,
    telephone: Waypoints,
    mystery: EyeOff,
    public_vote: Megaphone,
};

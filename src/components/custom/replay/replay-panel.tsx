import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { useLobbyReplay } from "@/hooks/lobby/use-lobby-replay";
import { createAudioLoader } from "@/lib/audio/sound-loader";
import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import { cn } from "@/lib/utils";
import type { ReplayTake } from "@/lib/ws/protocol";
import ReplayPlayer from "./replay-player";

type ReplayPanelProps = {
    replay: ReturnType<typeof useLobbyReplay>;
    roomState: RoomState | null;
    selfId: string | undefined;
    isHost: boolean;
    serverNow: () => number;
};

const ReplayPanel = ({ replay, roomState, selfId, isHost, serverNow }: ReplayPanelProps) => {
    const [forRoom, setForRoom] = useState(false);
    const [takeLoader] = useState(createAudioLoader);
    const forRoomId = useId();
    const { state, control, changeKeepTakes } = replay;
    const takes = replay.takes.filter((take) =>
        roomState?.players.some(({ id }) => id === take.playerId),
    );
    const isCurrent = (take: ReplayTake) =>
        take.roundId === state?.roundId && take.playerId === state.playerId;
    const current = takes.find(isCurrent);
    const selected = current ?? takes[0];
    if (!selected) {
        return (
            <Card className="w-full bg-white">
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Aucune imitation n'a été gardée pour le replay : elles ne le sont qu'avec
                        l'accord de leur joueur.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const shared = isHost && forRoom;
    const select = (take: ReplayTake) => control({ take, positionMs: 0, playing: false }, shared);
    const following = takes[(takes.indexOf(selected) + 1) % takes.length];

    return (
        <Card className="w-full bg-white">
            <CardContent className="flex flex-col gap-4">
                <h2 className="font-grotesque text-2xl font-bold text-foreground">
                    Meilleures imitations
                </h2>
                <ul className="flex max-h-60 flex-col gap-2 overflow-y-auto">
                    {takes.map((take) => (
                        <li key={take.takeUrl}>
                            <button
                                type="button"
                                aria-pressed={take === selected}
                                className={cn(
                                    "flex w-full cursor-pointer items-center gap-2 rounded-base border-2 border-border px-3 py-2 text-left text-sm font-bold text-foreground",
                                    take === selected ? "bg-chart-3" : "bg-secondary-background",
                                )}
                                onClick={() => select(take)}
                            >
                                <span className="font-mono text-xs">M{take.roundIndex + 1}</span>
                                <span className="min-w-0 flex-1 truncate">
                                    {nicknameOf(roomState, take.playerId)}
                                </span>
                                <span className="font-mono text-xs">{take.score} / 100</span>
                            </button>
                        </li>
                    ))}
                </ul>
                <ReplayPlayer
                    key={selected.takeUrl}
                    take={selected}
                    state={current ? state : null}
                    nickname={nicknameOf(roomState, selected.playerId)}
                    takeLoader={takeLoader}
                    serverNow={serverNow}
                    onControl={(command) => control(command, shared)}
                    onNext={following && takes.length > 1 ? () => select(following) : null}
                />
                {isHost && (
                    <div className="flex items-center gap-2.5">
                        <Checkbox id={forRoomId} checked={forRoom} onCheckedChange={setForRoom} />
                        <Label htmlFor={forRoomId} className="cursor-pointer text-sm font-medium">
                            Lire pour toute la salle
                        </Label>
                    </div>
                )}
                {takes.some((take) => take.playerId === selfId) && (
                    <Button
                        type="button"
                        variant="neutral"
                        size="sm"
                        onClick={() => changeKeepTakes(false)}
                    >
                        Supprimer mes imitations
                    </Button>
                )}
            </CardContent>
        </Card>
    );
};

export default ReplayPanel;

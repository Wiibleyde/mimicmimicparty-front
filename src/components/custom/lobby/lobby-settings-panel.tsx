import SectionTitle from "@/components/custom/section-title";
import { gameModeInfo } from "@/lib/lobby/game-modes";
import type { GameModeId } from "@/lib/ws/protocol";
import RoundsSelector from "./rounds-selector";
import SettingRow from "./setting-row";
import ToggleSettingRow from "./toggle-setting-row";

type AdvanceMode = "auto" | "manual";

type LobbySettingsPanelProps = {
    mode: GameModeId;
    rounds: number;
    onRoundsChange: (rounds: number) => void;
    wheel: boolean;
    onWheelChange: (wheel: boolean) => void;
    advance: AdvanceMode;
    onAdvanceChange: (advance: AdvanceMode) => void;
    disabled?: boolean;
};

const LobbySettingsPanel = ({
    mode,
    rounds,
    onRoundsChange,
    wheel,
    onWheelChange,
    advance,
    onAdvanceChange,
    disabled,
}: LobbySettingsPanelProps) => (
    <section className="flex w-full flex-col gap-3">
        <SectionTitle>Réglages</SectionTitle>
        <div className="divide-y-2 divide-border rounded-base border-2 border-border bg-secondary-background">
            {gameModeInfo(mode).fixedRounds ? (
                <SettingRow label="Manches" hint="Chacun imite un son à son tour.">
                    <p className="shrink-0 font-bold">1 par joueur</p>
                </SettingRow>
            ) : (
                <SettingRow label="Manches" hint="Un nouveau son à chaque manche.">
                    <RoundsSelector value={rounds} onChange={onRoundsChange} disabled={disabled} />
                </SettingRow>
            )}
            <ToggleSettingRow
                label="Roue des sabotages"
                hint="Avant chaque manche, elle tire un bonus ou déforme le son."
                checked={wheel}
                onChange={onWheelChange}
                disabled={disabled}
            />
            <ToggleSettingRow
                label="Enchaînement automatique"
                hint="Sans lui, c'est toi qui passes d'une prise à la suivante."
                checked={advance === "auto"}
                onChange={(auto) => onAdvanceChange(auto ? "auto" : "manual")}
                disabled={disabled}
            />
        </div>
    </section>
);

export default LobbySettingsPanel;

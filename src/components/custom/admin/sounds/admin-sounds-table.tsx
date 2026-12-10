import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { cn } from "@/lib/utils";
import AdminSoundStatusBadge from "./admin-sound-status-badge";

const COLUMNS = ["Son", "Alias", "Catégorie", "Pack", "Statut"];

type AdminSoundsTableProps = {
    sounds: readonly AdminSound[];
    selectedId: string | null;
    onSelect: (soundId: string) => void;
};

const AdminSoundsTable = ({ sounds, selectedId, onSelect }: AdminSoundsTableProps) => (
    <div className={cn("overflow-x-auto", adminPanelClassName)}>
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b-2 border-border">
                    {COLUMNS.map((column) => (
                        <th
                            key={column}
                            scope="col"
                            className={cn("px-4 py-3", adminLabelClassName)}
                        >
                            {column}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {sounds.length === 0 && (
                    <tr>
                        <td colSpan={COLUMNS.length} className="px-4 py-6 text-muted-foreground">
                            Aucun son.
                        </td>
                    </tr>
                )}
                {sounds.map((sound) => (
                    <tr
                        key={sound.id}
                        className={cn(
                            "border-b-2 border-border last:border-b-0",
                            sound.id === selectedId && "bg-chart-2",
                        )}
                    >
                        <td className="px-4 py-3 font-bold">
                            <button
                                type="button"
                                className="text-left"
                                aria-pressed={sound.id === selectedId}
                                onClick={() => onSelect(sound.id)}
                            >
                                {sound.name}
                            </button>
                        </td>
                        <td className="px-4 py-3">{sound.aliases.join(", ")}</td>
                        <td className="px-4 py-3">{sound.category}</td>
                        <td className="px-4 py-3">
                            {sound.packs.map((pack) => pack.name).join(", ")}
                        </td>
                        <td className="px-4 py-3">
                            <AdminSoundStatusBadge active={sound.active} />
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default AdminSoundsTable;

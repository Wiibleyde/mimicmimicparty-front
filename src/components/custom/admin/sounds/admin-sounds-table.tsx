import AdminTableShell from "@/components/custom/admin/admin-table-shell";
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
    <AdminTableShell columns={COLUMNS} emptyLabel="Aucun son." empty={sounds.length === 0}>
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
                <td className="px-4 py-3">{sound.packs.map((pack) => pack.name).join(", ")}</td>
                <td className="px-4 py-3">
                    <AdminSoundStatusBadge active={sound.active} />
                </td>
            </tr>
        ))}
    </AdminTableShell>
);

export default AdminSoundsTable;

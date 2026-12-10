import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { useSoundFeatures } from "@/hooks/admin/use-admin-sounds";
import { CURVE_HEIGHT, CURVE_WIDTH, pitchCurvePath } from "@/lib/admin/pitch-curve";
import { soundDurationLabel } from "@/lib/admin/sound-form";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { apiUrl } from "@/lib/api/url";

const AdminSoundPreview = ({ sound }: { sound: AdminSound }) => {
    const features = useSoundFeatures(sound.id);
    const play = () => void new Audio(apiUrl(sound.playbackUrl)).play();

    return (
        <div className="flex flex-col gap-2 rounded-base border-2 border-border bg-background p-3">
            <div className="flex items-center justify-between gap-2">
                <p className={adminLabelClassName}>Audio · {soundDurationLabel(sound)}</p>
                <Button size="xs" variant="neutral" onClick={play}>
                    Écouter
                </Button>
            </div>
            <p className={adminLabelClassName}>Courbe de pitch</p>
            {features.isError ? (
                <p role="alert" className="text-sm text-red-600">
                    Courbe indisponible.
                </p>
            ) : (
                <svg
                    viewBox={`0 0 ${CURVE_WIDTH} ${CURVE_HEIGHT}`}
                    className="h-14 w-full"
                    role="img"
                    aria-label="Courbe de pitch du son"
                >
                    {features.data && (
                        <path
                            d={pitchCurvePath(features.data)}
                            fill="none"
                            stroke="var(--main)"
                            strokeWidth={3}
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                </svg>
            )}
        </div>
    );
};

export default AdminSoundPreview;

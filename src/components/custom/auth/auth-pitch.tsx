import type { AuthMode } from "@/lib/auth/auth-mode";
import { cn } from "@/lib/utils";

const PITCH: Record<AuthMode, { title: string; mobileTitle?: string; description: string }> = {
    register: {
        title: "Garde ton profil d'une partie à l'autre",
        mobileTitle: "Garde ton profil",
        description:
            "Un compte, c'est ton pseudo, tes amis, tes packs et tes meilleures prises. Tu peux toujours jouer avec un simple pseudo.",
    },
    login: {
        title: "Content de te revoir",
        description: "Reconnecte-toi pour retrouver ton pseudo, tes amis et tes packs.",
    },
};

const BENEFITS = [
    { label: "Pseudo réservé, à toi seul", className: "bg-chart-2" },
    { label: "Liste d'amis et invitations", className: "bg-chart-4" },
    { label: "Tes packs de sons privés", className: "bg-chart-5" },
];

const AuthPitch = ({ mode }: { mode: AuthMode }) => {
    const { title, mobileTitle, description } = PITCH[mode];

    return (
        <div className="flex flex-col gap-4 md:w-120 md:shrink-0 md:gap-6">
            <h1 className="font-grotesque text-4xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground md:text-5xl">
                {mobileTitle ? (
                    <>
                        <span className="md:hidden">{mobileTitle}</span>
                        <span className="hidden md:inline">{title}</span>
                    </>
                ) : (
                    title
                )}
            </h1>
            <p className="text-sm text-muted-foreground md:text-base">{description}</p>
            <ul className="hidden flex-col gap-3 md:flex">
                {BENEFITS.map((benefit) => (
                    <li key={benefit.label} className="flex items-center gap-3 text-base font-bold">
                        <span
                            aria-hidden="true"
                            className={cn(
                                "flex size-7 items-center justify-center rounded-base border-2 border-border",
                                benefit.className,
                            )}
                        >
                            ✓
                        </span>
                        {benefit.label}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default AuthPitch;

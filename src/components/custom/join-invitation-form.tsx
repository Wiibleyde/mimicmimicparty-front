import type { FormEvent } from "react";
import FormErrorBanner from "@/components/custom/form-error-banner";
import MicTest from "@/components/custom/mic-test";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MicrophoneStatus } from "@/hooks/use-microphone";
import { cn } from "@/lib/utils";

type JoinInvitationFormProps = {
    roomCode: string;
    pseudo: string;
    onPseudoChange: (value: string) => void;
    pseudoError: string | null;
    bannerError: { title: string; description: string } | null;
    onMicStatusChange: (status: MicrophoneStatus) => void;
    canSubmit: boolean;
    pending: boolean;
    onSubmit: (event: FormEvent) => void;
};

const JoinInvitationForm = ({
    roomCode,
    pseudo,
    onPseudoChange,
    pseudoError,
    bannerError,
    onMicStatusChange,
    canSubmit,
    pending,
    onSubmit,
}: JoinInvitationFormProps) => (
    <form
        onSubmit={onSubmit}
        className="flex w-full flex-1 flex-col gap-5 md:w-[560px] md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow"
    >
        <Badge className="bg-chart-3 text-main-foreground text-sm">Invitation</Badge>
        <div className="flex flex-col gap-2">
            <h1 className="font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground">
                On t'invite à jouer
            </h1>
            <p className="text-base text-muted-foreground">Salle {roomCode} · Mode Classique</p>
        </div>

        <div className="flex flex-col gap-2">
            <Label htmlFor="pseudo" className="font-sans text-base font-bold">
                Ton pseudo
            </Label>
            <Input
                id="pseudo"
                value={pseudo}
                onChange={(event) => onPseudoChange(event.target.value)}
                placeholder="Ton pseudo"
                className={cn(pseudoError && "border-[3px] border-main")}
            />
            <p
                className={cn(
                    "text-sm",
                    pseudoError ? "font-medium text-main" : "text-muted-foreground",
                )}
            >
                {pseudoError ?? "Pas de compte : choisis juste un nom."}
            </p>
        </div>

        <MicTest onStatusChange={onMicStatusChange} />

        {bannerError && (
            <FormErrorBanner title={bannerError.title} description={bannerError.description} />
        )}

        <Button type="submit" className="w-full text-base" disabled={!canSubmit || pending}>
            Rejoindre la salle
        </Button>
        <p className="text-sm text-muted-foreground">
            Si la salle est pleine ou que la partie a commencé, on te le dit ici.
        </p>
    </form>
);

export default JoinInvitationForm;

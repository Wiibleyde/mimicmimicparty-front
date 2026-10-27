import { createFileRoute, Link } from "@tanstack/react-router";
import { type FormEvent, useId, useState } from "react";
import ColorPicker, { type PlayerColorId } from "@/components/custom/color-picker";
import MicTest from "@/components/custom/mic-test";
import PageLayout from "@/components/custom/pagelayout";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PSEUDO_MAX_LENGTH = 16;

export const Route = createFileRoute("/create")({
    component: CreateRoomPage,
});

function CreateRoomPage() {
    const colorLabelId = useId();
    const [pseudo, setPseudo] = useState("");
    const [color, setColor] = useState<PlayerColorId>("chart-1");

    const trimmedPseudo = pseudo.trim();
    const canSubmit = trimmedPseudo.length > 0;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
    };

    return (
        <PageLayout
            headerButtons={[
                <Link
                    key="back"
                    to="/"
                    className={buttonVariants({ variant: "neutral", size: "sm" })}
                >
                    ← Retour
                </Link>,
            ]}
            className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12"
        >
            <form
                onSubmit={handleSubmit}
                className="flex w-full flex-1 flex-col gap-5 md:w-[520px] md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow"
            >
                <div className="flex flex-col gap-2">
                    <h1 className="w-full font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground">
                        Créer une salle
                    </h1>
                    <p className="text-base text-muted-foreground">
                        Tu seras l'hôte : tu choisiras le mode et le pack dans le lobby.
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="pseudo" className="font-sans text-base font-bold">
                        Ton pseudo
                    </Label>
                    <Input
                        id="pseudo"
                        value={pseudo}
                        onChange={(event) => setPseudo(event.target.value)}
                        placeholder="Ton pseudo"
                        maxLength={PSEUDO_MAX_LENGTH}
                    />
                    <p className="text-sm text-muted-foreground">
                        Visible par les autres joueurs. {PSEUDO_MAX_LENGTH} caractères max.
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <span id={colorLabelId} className="font-sans text-base font-bold">
                        Ta couleur
                    </span>
                    <ColorPicker
                        value={color}
                        onChange={setColor}
                        initial={trimmedPseudo.charAt(0).toUpperCase()}
                        aria-labelledby={colorLabelId}
                    />
                </div>

                <MicTest />

                <div className="min-h-px flex-1 md:hidden" />

                <Button type="submit" className="w-full text-base" disabled={!canSubmit}>
                    Créer la salle
                </Button>
            </form>
        </PageLayout>
    );
}

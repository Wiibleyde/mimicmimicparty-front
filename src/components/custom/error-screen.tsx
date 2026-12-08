import { Button } from "@/components/ui/button";

export default function ErrorScreen() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center">
            <h1 className="font-heading text-4xl font-bold">Oups, le jeu a planté</h1>
            <p className="max-w-md text-muted-foreground">
                L'erreur a été signalée à l'équipe. Recharge la page pour reprendre.
            </p>
            <Button size="lg" onClick={() => window.location.reload()}>
                Recharger
            </Button>
        </main>
    );
}

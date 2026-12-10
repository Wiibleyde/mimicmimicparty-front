import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const AuthWelcome = ({ pseudo }: { pseudo: string }) => (
    <div className="flex w-full flex-col gap-5">
        <h2 className="font-grotesque text-3xl font-bold leading-[1.1] text-foreground">
            Bienvenue {pseudo} !
        </h2>
        <p className="w-full rounded-base border-2 border-border bg-chart-4 p-3 text-sm font-medium leading-[1.45] text-foreground">
            Ton compte est créé.
        </p>
        <Button size="lg" className="w-full" nativeButton={false} render={<Link to="/" />}>
            Jouer
        </Button>
    </div>
);

export default AuthWelcome;

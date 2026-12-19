import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const AuthAlternative = () => (
    <>
        <p className="text-center font-mono text-xs font-bold uppercase leading-[1.3] tracking-[0.12em] text-muted-foreground">
            ou
        </p>
        <Button variant="neutral" className="w-full" nativeButton={false} render={<Link to="/" />}>
            Continuer avec un pseudo seul
        </Button>
    </>
);

export default AuthAlternative;

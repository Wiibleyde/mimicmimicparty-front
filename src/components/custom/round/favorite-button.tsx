import { Button } from "@/components/ui/button";

export type RevealFavorite = {
    chosen: boolean;
    currentChoice: string | null;
    onPick: () => void;
};

const FavoriteButton = ({ chosen, currentChoice, onPick }: RevealFavorite) => (
    <div className="flex flex-col gap-1.5">
        <Button
            variant={chosen ? "default" : "neutral"}
            aria-pressed={chosen}
            disabled={chosen}
            onClick={onPick}
        >
            <span aria-hidden="true">{chosen ? "♥" : "♡"}</span>
            Coup de cœur
        </Button>
        {!chosen && currentChoice && (
            <p className="text-sm text-muted-foreground">
                Ton coup de cœur actuel : {currentChoice}
            </p>
        )}
    </div>
);

export default FavoriteButton;

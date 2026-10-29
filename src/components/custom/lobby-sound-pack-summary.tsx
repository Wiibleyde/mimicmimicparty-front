import { Button } from "@/components/ui/button";

const LobbySoundPackSummary = () => {
    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Pack de sons</p>
            <div className="flex flex-wrap items-start gap-2.5">
                <Button type="button" size="sm">
                    Aléatoire
                </Button>
            </div>
        </div>
    );
};

export default LobbySoundPackSummary;

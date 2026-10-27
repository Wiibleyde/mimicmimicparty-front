import { createFileRoute } from "@tanstack/react-router";
import Game from "@/components/custom/game";
import PageLayout from "@/components/custom/pagelayout";
import Score from "@/components/custom/score";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/game")({
    component: GamePage,
});

function GamePage() {
    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" className="bg-secondary-background">
                    Manche 2 / 5
                </Badge>,
                <Badge key="round" className="bg-chart-3">
                    Ecoute 1 / 3
                </Badge>,
                <Button variant="noShadow" size="sm" key="join" className="bg-secondary-background">
                    Quitter
                </Button>,
            ]}
            className="w-full h-full flex flex-1 gap-7"
        >
            <Score />
            <Game />
        </PageLayout>
    );
}

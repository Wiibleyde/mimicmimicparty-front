import { createFileRoute } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import Score from "@/components/custom/score";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/game")({
    component: GamePage,
});

function GamePage() {
    return (
        <PageLayout
            headerButtons={[
                <Button variant="default" size="sm" key="join">
                    Rejoindre une partie
                </Button>,
                <Button variant="default" size="sm" key="create">
                    Créer une partie
                </Button>,
            ]}
            className="w-full h-full"
        >
            <Score />
        </PageLayout>
    );
}

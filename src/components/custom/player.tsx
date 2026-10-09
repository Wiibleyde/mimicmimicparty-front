import { Card } from "../ui/card";

interface PlayerProps {
    name: string;
    score: number;
}

const Player = ({
    name,
    score
}: PlayerProps) => {
    return (
        <Card className="shadow-none!">

        </Card>
    )
}

export default Player
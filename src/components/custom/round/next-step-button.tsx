import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type NextStepButtonProps = {
    advancing: boolean;
    onNext: () => void;
};

const NextStepButton = ({ advancing, onNext }: NextStepButtonProps) => (
    <Button
        type="button"
        size="sm"
        aria-label="Suivant"
        disabled={advancing}
        className="-right-4 md:-right-5 -translate-y-1/2 absolute top-1/2 z-10 rounded-full"
        onClick={onNext}
    >
        <ChevronRight />
    </Button>
);

export default NextStepButton;

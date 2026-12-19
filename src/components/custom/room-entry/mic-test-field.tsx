import { Headphones } from "lucide-react";
import MicTest from "@/components/custom/room-entry/mic-test";
import type { MicrophoneStatus } from "@/hooks/mic/use-microphone";

type MicTestFieldProps = {
    onStatusChange: (status: MicrophoneStatus) => void;
    micTested: boolean;
    action: string;
};

const MicTestField = ({ onStatusChange, micTested, action }: MicTestFieldProps) => (
    <div className="flex flex-col gap-2">
        <MicTest onStatusChange={onStatusChange} />
        {micTested ? (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Headphones className="size-4 shrink-0" aria-hidden />
                Joue avec un casque, sinon le son à imiter repasse dans ton micro.
            </p>
        ) : (
            <p className="text-sm text-muted-foreground">{`Teste ton micro pour ${action}.`}</p>
        )}
    </div>
);

export default MicTestField;

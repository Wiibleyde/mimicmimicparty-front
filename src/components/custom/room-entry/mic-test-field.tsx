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
        {!micTested && (
            <p className="text-sm text-muted-foreground">
                {`Teste ton micro pour pouvoir ${action}.`}
            </p>
        )}
    </div>
);

export default MicTestField;

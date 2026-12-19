import PreviewButton from "@/components/custom/preview-button";

type PackSoundRowProps = {
    name: string;
    playbackUrl: string | null;
    children?: React.ReactNode;
};

const PackSoundRow = ({ name, playbackUrl, children }: PackSoundRowProps) => (
    <li className="flex flex-wrap items-center justify-end gap-2 rounded-base border-2 border-border bg-background px-3 py-1.5">
        <span className="min-w-32 flex-1 truncate font-bold">{name}</span>
        <PreviewButton name={name} previewUrl={playbackUrl} />
        {children}
    </li>
);

export default PackSoundRow;

interface BlobProps {
    status: "ready" | "lost" | "win" | "saboted";
    text?: string;
    width?: number;
    height?: number;
}

const Blob = ({
    status,
    text,
    width = 200,
    height = 200,
}: BlobProps) => {
    return (
        <div className="flex flex-col gap-3">
            <img src={`/blob/${status}.svg`} alt={status} width={width} height={height} />
            <p className="text-center text-lg font-bold">{text}</p>
        </div>
    )
}

export default Blob
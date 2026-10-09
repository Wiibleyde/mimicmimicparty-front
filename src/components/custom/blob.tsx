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
        <div className="w-auto h-auto flex flex-col gap-3 items-center justify-center">
            <img src={`/blob/${status}.svg`} alt={status} width={width} height={height} />
            <p className="text-2xl font-grotesque font-bold">
                {text}
            </p>
        </div>
    )
}

export default Blob
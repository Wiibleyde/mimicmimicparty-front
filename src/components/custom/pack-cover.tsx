import { apiUrl } from "@/lib/api/url";
import { cn } from "@/lib/utils";

type PackCoverProps = {
    name: string;
    coverUrl?: string | null;
    className?: string;
};

const PackCover = ({ name, coverUrl, className }: PackCoverProps) =>
    coverUrl ? (
        <img
            src={apiUrl(coverUrl)}
            alt=""
            className={cn(
                "size-14 shrink-0 rounded-base border-2 border-border object-cover",
                className,
            )}
        />
    ) : (
        <div
            aria-hidden="true"
            className={cn(
                "flex size-14 shrink-0 items-center justify-center rounded-base border-2 border-border bg-chart-2 font-grotesque text-2xl font-bold",
                className,
            )}
        >
            {name.trim().charAt(0).toUpperCase() || "?"}
        </div>
    );

export default PackCover;

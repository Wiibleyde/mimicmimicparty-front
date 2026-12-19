import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface HeaderProps {
    buttons?: React.ReactNode[];
}

const Header = ({ buttons = [] }: HeaderProps) => {
    const crowded = buttons.filter(Boolean).length > 1;

    return (
        <nav className="flex min-h-10 w-full items-center justify-between gap-3">
            <Link
                to="/"
                className="flex shrink-0 items-center gap-2 rounded-base font-grotesque text-lg font-extrabold whitespace-nowrap text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 lg:text-2xl"
            >
                <img src="/blob/ready.svg" alt="" width={36} height={36} className="size-9" />
                <span className={cn(crowded && "max-sm:sr-only")}>Mimic Party x2</span>
            </Link>
            <div className="flex min-w-0 items-center justify-end gap-2 lg:gap-3">{buttons}</div>
        </nav>
    );
};

export default Header;

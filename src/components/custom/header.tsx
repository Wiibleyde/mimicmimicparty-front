import { Link } from "@tanstack/react-router";

interface HeaderProps {
    buttons?: React.ReactNode[];
}

const Header = ({ buttons }: HeaderProps) => {
    return (
        <nav className="w-full min-h-9 flex flex-row flex-wrap justify-between items-center gap-x-3 gap-y-2">
            <Link
                to="/"
                className="flex flex-row items-center gap-2 rounded-base whitespace-nowrap text-base font-bold text-foreground underline-offset-4 decoration-2 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 lg:gap-2.5 lg:text-2xl"
            >
                <span className="size-4.5 rounded-full bg-main lg:size-5.5" aria-hidden="true" />
                Mimic Party x2
            </Link>
            <div className="ml-auto flex flex-row flex-wrap justify-end gap-2 items-center lg:gap-3">
                {buttons}
            </div>
        </nav>
    );
};

export default Header;

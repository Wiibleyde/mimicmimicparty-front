import { Link } from "@tanstack/react-router";

interface HeaderProps {
    buttons?: React.ReactNode[];
}

const Header = ({ buttons }: HeaderProps) => {
    return (
        <nav className="w-full min-h-9 flex flex-row flex-wrap justify-between items-center gap-x-3 gap-y-2">
            <div className="flex flex-row gap-2 items-center lg:gap-2.5">
                <div className="size-4.5 rounded-full bg-main lg:size-5.5" />
                <Link
                    to="/"
                    className="whitespace-nowrap text-base font-bold text-foreground lg:text-2xl"
                >
                    Mimic Party x2
                </Link>
            </div>
            <div className="ml-auto flex flex-row gap-2 items-center lg:gap-3">{buttons}</div>
        </nav>
    );
};

export default Header;

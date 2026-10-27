import { Link } from "@tanstack/react-router";

interface HeaderProps {
    buttons?: React.ReactNode[];
}

const Header = ({ buttons }: HeaderProps) => {
    return (
        <nav className="w-full h-9 flex flex-row justify-between items-center">
            <div className="flex flex-row gap-2.5 items-center">
                <div className="w-5.5 h-5.5 rounded-full bg-main" />
                <Link to="/" className="hidden text-2xl font-bold text-foreground sm:block">
                    Mimic Party x2
                </Link>
            </div>
            <div className="flex flex-row gap-2 items-center lg:gap-3">{buttons}</div>
        </nav>
    );
};

export default Header;

import { cn } from "@/lib/utils";
import Header from "./header";

interface PageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
    headerButtons?: React.ReactNode[];
    children: React.ReactNode;
}

const PageLayout = ({ headerButtons, children, className, ...props }: PageLayoutProps) => {
    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col items-center justify-start px-4 pt-3 pb-6 sm:px-6 lg:px-8 lg:pt-5 lg:pb-8">
            <Header buttons={headerButtons} />
            <main className={cn("mt-5 lg:mt-7", className)} {...props}>
                {children}
            </main>
        </div>
    );
};

export default PageLayout;

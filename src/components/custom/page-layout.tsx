import { cn } from "@/lib/utils";
import Header from "./header";

interface PageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
    headerButtons?: React.ReactNode[];
    children: React.ReactNode;
}

const PageLayout = ({ headerButtons, children, className, ...props }: PageLayoutProps) => {
    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-start bg-background pt-14 pb-8.5 px-5 lg:pt-7.5 lg:pb-9.5 lg:px-12">
            <Header buttons={headerButtons} />
            <main className={cn("mt-4 lg:mt-7", className)} {...props}>
                {children}
            </main>
        </div>
    );
};

export default PageLayout;

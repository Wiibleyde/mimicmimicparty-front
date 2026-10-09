import Header from "./header";

interface PageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
    headerButtons?: React.ReactNode[];
    children: React.ReactNode;
}

const PageLayout = ({
    headerButtons,
    children,
    className,
    ...props
}: PageLayoutProps) => {
    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-start bg-background pt-7.5 pb-9.5">
        <Header buttons={headerButtons} />
            <main className={className} {...props}>
                {children}
            </main>
        </div>
    )
}

export default PageLayout
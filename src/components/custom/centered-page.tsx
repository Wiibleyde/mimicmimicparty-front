import PageLayout from "@/components/custom/page-layout";
import { cn } from "@/lib/utils";

type CenteredPageProps = {
    headerButtons?: React.ReactNode[];
    children: React.ReactNode;
};

export const centeredCardClassName = (wide = false) =>
    cn(
        "flex w-full flex-col gap-5 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow md:px-8 md:py-8",
        wide ? "md:w-[560px]" : "md:w-[500px]",
    );

const CenteredPage = ({ headerButtons, children }: CenteredPageProps) => (
    <PageLayout
        headerButtons={headerButtons}
        className="flex w-full flex-1 flex-col items-center md:justify-center"
    >
        {children}
    </PageLayout>
);

export default CenteredPage;

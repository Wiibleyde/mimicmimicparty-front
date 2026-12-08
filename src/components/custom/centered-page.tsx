import PageLayout from "@/components/custom/page-layout";
import { cn } from "@/lib/utils";

type CenteredPageProps = {
    headerButtons?: React.ReactNode[];
    children: React.ReactNode;
};

export const centeredCardClassName = (wide = false) =>
    cn(
        "flex w-full flex-1 flex-col gap-5 md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow",
        wide ? "md:w-[560px]" : "md:w-[520px]",
    );

const CenteredPage = ({ headerButtons, children }: CenteredPageProps) => (
    <PageLayout
        headerButtons={headerButtons}
        className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12"
    >
        {children}
    </PageLayout>
);

export default CenteredPage;

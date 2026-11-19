import PageTitle from "@/components/custom/page-title";

type RoomEntryHeadingProps = {
    title: string;
    description: string;
};

const RoomEntryHeading = ({ title, description }: RoomEntryHeadingProps) => (
    <div className="flex flex-col gap-2">
        <PageTitle>{title}</PageTitle>
        <p className="text-base text-muted-foreground">{description}</p>
    </div>
);

export default RoomEntryHeading;

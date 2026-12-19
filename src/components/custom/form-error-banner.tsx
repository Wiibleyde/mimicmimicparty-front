type FormErrorBannerProps = {
    title: string;
    description: string;
};

const FormErrorBanner = ({ title, description }: FormErrorBannerProps) => {
    return (
        <div
            role="alert"
            className="flex w-full items-start gap-3 rounded-base border-2 border-border bg-main px-[14px] py-3"
        >
            <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground">
                <span className="font-bold text-secondary-background text-base">!</span>
            </div>
            <div className="flex flex-col gap-0.5 text-foreground">
                <p className="font-bold text-base">{title}</p>
                <p className="font-medium text-sm">{description}</p>
            </div>
        </div>
    );
};

export default FormErrorBanner;

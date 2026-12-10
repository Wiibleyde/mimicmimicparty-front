const AuthFormBanner = ({ message }: { message: string }) => (
    <p
        role="alert"
        className="w-full rounded-base border-2 border-border bg-main p-3 text-sm font-medium leading-[1.45] text-main-foreground"
    >
        {message}
    </p>
);

export default AuthFormBanner;

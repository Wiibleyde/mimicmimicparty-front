import { cn } from "@/lib/utils";

type AdminErrorTextProps = { message: string; className?: string };

const AdminErrorText = ({ message, className }: AdminErrorTextProps) => (
    <p role="alert" className={cn("text-sm text-red-600", className)}>
        {message}
    </p>
);

export default AdminErrorText;

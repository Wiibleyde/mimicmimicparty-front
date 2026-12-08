import { Link } from "@tanstack/react-router";
import CenteredPage from "@/components/custom/centered-page";
import { Button } from "@/components/ui/button";

const RoomEntryLayout = ({ children }: { children: React.ReactNode }) => (
    <CenteredPage
        headerButtons={[
            <Button
                key="back"
                variant="neutral"
                size="sm"
                nativeButton={false}
                render={<Link to="/" />}
            >
                ← Retour
            </Button>,
        ]}
    >
        {children}
    </CenteredPage>
);

export default RoomEntryLayout;

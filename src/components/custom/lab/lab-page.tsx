import { Link } from "@tanstack/react-router";
import { useState } from "react";
import AdminKeyForm from "@/components/custom/lab/admin-key-form";
import LabWorkspace from "@/components/custom/lab/lab-workspace";
import PageLayout from "@/components/custom/page-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { storeAdminKey, storedAdminKey } from "@/lib/lab/admin-key-storage";

const LabPage = () => {
    const [adminKey, setAdminKey] = useState(storedAdminKey);
    const saveAdminKey = (key: string) => {
        storeAdminKey(key);
        setAdminKey(key);
    };

    return (
        <PageLayout
            headerButtons={[
                <Badge key="lab" variant="neutral">
                    Lab scoring
                </Badge>,
                ...(adminKey
                    ? [
                          <Button
                              key="logout"
                              variant="neutral"
                              size="sm"
                              onClick={() => saveAdminKey("")}
                          >
                              Oublier la clé
                          </Button>,
                      ]
                    : []),
                <Button
                    key="home"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Accueil
                </Button>,
            ]}
            className="flex w-full max-w-6xl flex-1 flex-col items-center gap-6"
        >
            {adminKey ? (
                <LabWorkspace adminKey={adminKey} />
            ) : (
                <AdminKeyForm onSubmit={saveAdminKey} />
            )}
        </PageLayout>
    );
};

export default LabPage;

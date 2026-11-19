import { useEffect } from "react";
import { useToastManager } from "@/components/ui/toast";
import { getUsesHeadphones, storeUsesHeadphones } from "@/lib/mic/headphones-preference";

const TIP_DURATION_MS = 5000;

export const useHeadphonesTip = () => {
    const { add, close } = useToastManager();

    useEffect(() => {
        if (getUsesHeadphones()) return;

        const id = add({
            title: "Mets un casque",
            description: "Sinon le son à imiter risque de repasser dans ton micro.",
            timeout: TIP_DURATION_MS,
            actionProps: {
                children: "J'utilise un casque",
                onClick() {
                    storeUsesHeadphones();
                    close(id);
                },
            },
        });

        return () => close(id);
    }, [add, close]);
};

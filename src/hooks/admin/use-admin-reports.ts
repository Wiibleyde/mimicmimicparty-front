import { useQuery } from "@tanstack/react-query";
import { listAllOpenReports } from "@/lib/api/admin-reports";

export const useOpenReports = () =>
    useQuery({
        queryKey: ["admin-reports"],
        queryFn: listAllOpenReports,
        retry: false,
    });

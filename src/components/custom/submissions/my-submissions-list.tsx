import { useState } from "react";
import Pager from "@/components/custom/pager";
import { useMySubmissions } from "@/hooks/submissions/use-my-submissions";
import MySubmissionRow from "./my-submission-row";

const MySubmissionsList = () => {
    const [pageNumber, setPageNumber] = useState(1);
    const { data, isPending, isError } = useMySubmissions(pageNumber);

    if (isPending) return <p className="text-muted-foreground">Chargement...</p>;
    if (isError || !data) {
        return (
            <p role="alert" className="text-sm text-red-600">
                Impossible de charger tes propositions.
            </p>
        );
    }
    if (data.total === 0) {
        return <p className="text-muted-foreground">Tu n'as encore rien proposé.</p>;
    }

    return (
        <div className="flex flex-col gap-3">
            <ul className="flex flex-col gap-3">
                {data.items.map((submission) => (
                    <MySubmissionRow key={submission.id} submission={submission} />
                ))}
            </ul>
            <Pager
                page={data.page}
                pageSize={data.pageSize}
                total={data.total}
                totalLabel={`${data.total} proposition${data.total > 1 ? "s" : ""}`}
                onChange={setPageNumber}
            />
        </div>
    );
};

export default MySubmissionsList;

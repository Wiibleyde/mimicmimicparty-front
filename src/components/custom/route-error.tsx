import type { ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";
import { errorReporter } from "@/lib/sentry";
import { ErrorScreen } from "./error-screen";

export function RouteError({ error }: ErrorComponentProps) {
    useEffect(() => errorReporter.capture(error), [error]);
    return <ErrorScreen />;
}

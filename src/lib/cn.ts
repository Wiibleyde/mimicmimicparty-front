import { clsx } from "clsx";
import type { ClassValue } from "cn";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

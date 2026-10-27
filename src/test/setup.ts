import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom n'implémente pas elementFromPoint, appelé par input-otp.
document.elementFromPoint = () => null;

afterEach(cleanup);

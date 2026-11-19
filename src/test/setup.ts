import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom n'implémente pas elementFromPoint, appelé par input-otp.
document.elementFromPoint = () => null;

// jsdom n'implémente pas le canvas : `getContext` renverrait null après un message d'erreur.
HTMLCanvasElement.prototype.getContext = () => null;

afterEach(cleanup);

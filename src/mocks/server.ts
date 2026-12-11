// Starts the mocked GitHub API for this process: fetch calls to api.github.com
// are answered from the fixtures, and any other request is let through.
import { setupServer } from "msw/node";
import { handlers } from "./handlers.ts";

export const server = setupServer(...handlers);
export const startMocks = (): void => server.listen({ onUnhandledFrame: "bypass" });

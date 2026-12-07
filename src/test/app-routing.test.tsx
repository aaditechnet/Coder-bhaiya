import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    "/learn",
    "/programming-languages",
    "/learn/python",
    "/learn/cpp-programming",
    "/dsa",
    "/visual-learning",
    "/coding-lab",
    "/about",
    "/debugging",
    "/quiz",
    "/dashboard",
    "/auth",
    "/profile",
    "/reset-password",
    "/cs-roadmap",
    "/cs-careers",
    "/cs-projects",
    "/cs-progress",
    "/cs-mentor",
    "/cs-topic/1-computer-foundations-computer-fundamentals",
  ])("matches the requested destination at %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

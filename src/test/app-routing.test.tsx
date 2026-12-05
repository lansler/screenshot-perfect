import { QueryClient } from "@tanstack/react-query";
import { matchRoutes } from "react-router";
import { describe, expect, it } from "vitest";

import { createRoutes } from "@/routes";

// Match routes without running loaders or rendering: loaders need a network
// the test run lacks.
describe("App routing", () => {
  const routes = createRoutes(new QueryClient());

  it.each(["/", "/app", "/auth", "/signup", "/reset-password"])("matches a page for %s instead of falling back to not found", (url) => {
    const matched = matchRoutes(routes, url)?.at(-1)?.route;

    expect(matched).toBeDefined();
    expect(matched?.path).not.toBe("*");
  });

  it("falls back to not found for an unknown URL", () => {
    expect(matchRoutes(routes, "/nope")?.at(-1)?.route.path).toBe("*");
  });
});

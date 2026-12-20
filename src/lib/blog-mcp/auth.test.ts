import { describe, expect, it } from "vitest";
import { readBearerToken } from "./auth";

describe("readBearerToken", () => {
  it("reads a bearer token and ignores other schemes", () => {
    expect(
      readBearerToken(new Request("http://localhost/api/mcp", {
        headers: { authorization: "Bearer secret-token" },
      })),
    ).toBe("secret-token");

    expect(
      readBearerToken(new Request("http://localhost/api/mcp", {
        headers: { authorization: "Basic abc" },
      })),
    ).toBeNull();
  });
});

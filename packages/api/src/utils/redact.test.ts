import { describe, expect, it } from "vitest";

import { redact } from "./redact";

describe("redact", () => {
  it("replaces sensitive values at any depth", () => {
    expect(
      redact({
        body: {
          token: "ghp_abc",
          newPassword: "hunter2",
          webhooks: [{ name: "ci", secret: "s3cr3t" }],
        },
        query: { api_key: "kan_123", code: "oauth-code" },
      }),
    ).toEqual({
      body: {
        token: "[REDACTED]",
        newPassword: "[REDACTED]",
        webhooks: [{ name: "ci", secret: "[REDACTED]" }],
      },
      query: { api_key: "[REDACTED]", code: "[REDACTED]" },
    });
  });

  it("keeps other values and does not mutate the input", () => {
    const input = { workspacePublicId: "abc", secret: "keep-me", limit: 5 };

    expect(redact(input)).toMatchObject({
      workspacePublicId: "abc",
      limit: 5,
    });
    expect(input.secret).toBe("keep-me");
  });

  it("passes through primitives and empty values", () => {
    expect(redact(undefined)).toBeUndefined();
    expect(redact("text")).toBe("text");
    expect(redact({ token: null })).toEqual({ token: null });
  });
});

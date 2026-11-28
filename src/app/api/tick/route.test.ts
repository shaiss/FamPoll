import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, describe, it } from "node:test";
import { GET, isTickUnauthorized } from "./route";

const SECRET = "test-cron-secret";

afterEach(() => {
  delete process.env.CRON_SECRET;
});

function tickRequest(authorization?: string): Request {
  const headers = new Headers();
  if (authorization !== undefined) headers.set("authorization", authorization);
  return new Request("http://localhost/api/tick", { method: "GET", headers });
}

describe("isTickUnauthorized", () => {
  it("rejects when CRON_SECRET is unset, even with a Bearer header", () => {
    assert.equal(isTickUnauthorized(`Bearer ${SECRET}`, ""), true);
    assert.equal(isTickUnauthorized("Bearer anything", ""), true);
    assert.equal(isTickUnauthorized(null, ""), true);
  });

  it("rejects when the Authorization header is missing", () => {
    assert.equal(isTickUnauthorized(null, SECRET), true);
    assert.equal(isTickUnauthorized("", SECRET), true);
  });

  it("rejects when the Bearer token is wrong", () => {
    assert.equal(isTickUnauthorized("Bearer wrong-secret", SECRET), true);
    assert.equal(isTickUnauthorized("Bearer", SECRET), true);
    assert.equal(isTickUnauthorized(SECRET, SECRET), true);
  });

  it("accepts the correct Bearer token", () => {
    assert.equal(isTickUnauthorized(`Bearer ${SECRET}`, SECRET), false);
    assert.equal(isTickUnauthorized(`bearer ${SECRET}`, SECRET), false);
  });
});

describe("GET /api/tick auth", () => {
  it("returns 401 when CRON_SECRET is unset", async () => {
    delete process.env.CRON_SECRET;
    const res = await GET(tickRequest(`Bearer ${SECRET}`));
    assert.equal(res.status, 401);
  });

  it("returns 401 when the Authorization header is missing", async () => {
    process.env.CRON_SECRET = SECRET;
    const res = await GET(tickRequest());
    assert.equal(res.status, 401);
  });

  it("returns 401 when the Bearer token is wrong", async () => {
    process.env.CRON_SECRET = SECRET;
    const res = await GET(tickRequest("Bearer wrong-secret"));
    assert.equal(res.status, 401);
  });

  it("accepts the correct Bearer token", async () => {
    process.env.CRON_SECRET = SECRET;
    const res = await GET(tickRequest(`Bearer ${SECRET}`));
    // No DATABASE_URL in unit tests → authorized but skipped, not 401.
    assert.notEqual(res.status, 401);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean; skipped?: string };
    assert.equal(body.ok, true);
    assert.equal(body.skipped, "not configured");
  });
});

describe("vercel.json cron", () => {
  it("schedules a single daily GET of /api/tick", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
      crons?: Array<{ path?: string; schedule?: string }>;
    };
    assert.ok(Array.isArray(config.crons), "crons array must exist");
    assert.equal(config.crons.length, 1);
    const cron = config.crons[0]!;
    assert.equal(cron.path, "/api/tick");
    // Five-field cron with day-of-month and day-of-week wildcards → once per day.
    assert.match(cron.schedule ?? "", /^\S+ \S+ \* \* \*$/);
  });
});

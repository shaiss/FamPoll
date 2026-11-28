import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, afterEach, before, describe, it } from "node:test";

const SECRET = "test-cron-secret";

type TickRoute = typeof import("./route");

let GET: TickRoute["GET"];
let isTickUnauthorized: TickRoute["isTickUnauthorized"];

const savedEnv = {
  DATABASE_URL: process.env.DATABASE_URL,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
  CRON_SECRET: process.env.CRON_SECRET,
};

before(async () => {
  // hasDatabase / hasMailer are fixed when @/lib/env loads; clear side-effect
  // env before the route (and env) module evaluates so GET never hits a DB or mailer.
  delete process.env.DATABASE_URL;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.CRON_SECRET;
  ({ GET, isTickUnauthorized } = await import("./route"));
});

after(() => {
  restoreEnv("DATABASE_URL", savedEnv.DATABASE_URL);
  restoreEnv("RESEND_API_KEY", savedEnv.RESEND_API_KEY);
  restoreEnv("RESEND_FROM_EMAIL", savedEnv.RESEND_FROM_EMAIL);
  restoreEnv("CRON_SECRET", savedEnv.CRON_SECRET);
});

afterEach(() => {
  delete process.env.CRON_SECRET;
});

function restoreEnv(key: keyof typeof savedEnv, value: string | undefined): void {
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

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

  it("rejects Bearer with extra words after the token", () => {
    assert.equal(isTickUnauthorized(`Bearer ${SECRET} extra`, SECRET), true);
    assert.equal(isTickUnauthorized("Bearer a b", SECRET), true);
  });

  it("accepts the correct Bearer token", () => {
    assert.equal(isTickUnauthorized(`Bearer ${SECRET}`, SECRET), false);
    assert.equal(isTickUnauthorized(`bearer ${SECRET}`, SECRET), false);
  });

  it("accepts Bearer with tab/multi-space before the token", () => {
    assert.equal(isTickUnauthorized(`Bearer\t  ${SECRET}`, SECRET), false);
    assert.equal(isTickUnauthorized(`Bearer   ${SECRET}`, SECRET), false);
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

  it("accepts the correct Bearer token without touching DB or mail", async () => {
    process.env.CRON_SECRET = SECRET;
    const res = await GET(tickRequest(`Bearer ${SECRET}`));
    // Env was cleared before import → authorized but skipped, not 401.
    assert.notEqual(res.status, 401);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean; skipped?: string };
    assert.equal(body.ok, true);
    assert.equal(body.skipped, "not configured");
  });
});

describe("vercel.json cron", () => {
  it("schedules exactly one daily /api/tick at 08:00 UTC", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
      crons?: Array<{ path?: string; schedule?: string }>;
    };
    assert.ok(Array.isArray(config.crons), "crons array must exist");
    assert.equal(config.crons.length, 1);
    const cron = config.crons[0]!;
    assert.equal(cron.path, "/api/tick");
    assert.equal(cron.schedule, "0 8 * * *");
  });
});

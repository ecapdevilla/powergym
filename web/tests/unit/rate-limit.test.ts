// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from "vitest";
import { checkRateLimit, resetMemoryRateLimit } from "@/lib/rate-limit";

describe("rate limit con fallback en memoria", () => {
  beforeEach(() => {
    resetMemoryRateLimit();
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");
  });

  it("permite hasta el límite y bloquea el siguiente intento con retryAfter", async () => {
    const now = 1_000_000;
    const a = await checkRateLimit("admin:ip1", { limit: 2, windowSec: 60, now });
    const b = await checkRateLimit("admin:ip1", { limit: 2, windowSec: 60, now: now + 1000 });
    const c = await checkRateLimit("admin:ip1", { limit: 2, windowSec: 60, now: now + 2000 });
    expect(a).toMatchObject({ allowed: true, remaining: 1, backend: "memory" });
    expect(b).toMatchObject({ allowed: true, remaining: 0, backend: "memory" });
    expect(c.allowed).toBe(false);
    expect(c.remaining).toBe(0);
    expect(c.retryAfterSec).toBe(58);
  });

  it("reinicia la ventana y separa claves", async () => {
    const now = 5_000_000;
    await checkRateLimit("k1", { limit: 1, windowSec: 10, now });
    expect((await checkRateLimit("k1", { limit: 1, windowSec: 10, now: now + 500 })).allowed).toBe(false);
    expect((await checkRateLimit("k2", { limit: 1, windowSec: 10, now: now + 500 })).allowed).toBe(true);
    expect((await checkRateLimit("k1", { limit: 1, windowSec: 10, now: now + 10_000 })).allowed).toBe(true);
  });

  it("cae a memoria si Upstash está configurado pero no responde", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "http://127.0.0.1:9");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token-falso");
    const res = await checkRateLimit("fallback", { limit: 3, windowSec: 60 });
    expect(res.allowed).toBe(true);
    expect(res.backend).toBe("memory");
  });
});

// @vitest-environment node
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

describe("proxy CSP con nonce", () => {
  it("emite CSP con nonce único por petición, strict-dynamic y estilos sin inline", () => {
    const a = proxy(new NextRequest("https://powergym.example/"));
    const b = proxy(new NextRequest("https://powergym.example/"));
    const cspA = a.headers.get("content-security-policy") || "";
    const cspB = b.headers.get("content-security-policy") || "";
    const nonceA = cspA.match(/'nonce-([^']+)'/)?.[1];
    const nonceB = cspB.match(/'nonce-([^']+)'/)?.[1];

    expect(nonceA).toBeTruthy();
    expect(nonceB).toBeTruthy();
    expect(nonceA).not.toBe(nonceB);
    expect(cspA).toContain("default-src 'self'");
    expect(cspA).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(cspA).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(cspA).toMatch(/style-src 'self'(;|$)/);
    expect(cspA).not.toContain("style-src-attr");
    expect(cspA).not.toMatch(/style-src[^;]*'unsafe-inline'/);
    expect(cspA).toContain("frame-ancestors 'self'");
    expect(cspA).toContain("object-src 'none'");
    expect(cspA).toContain("connect-src 'self' https://*.supabase.co wss://*.supabase.co");
  });

  it("propaga el nonce en la cabecera de la petición reenviada", () => {
    const res = proxy(new NextRequest("https://powergym.example/"));
    const csp = res.headers.get("content-security-policy") || "";
    const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
    expect(nonce).toBeTruthy();
    expect(res.headers.get("content-security-policy")).toContain(`'nonce-${nonce}'`);
  });
});

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectNoAxeViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

test.describe("Páginas públicas de PowerGym", () => {
  test("login accesible con formulario etiquetado y CSP estricta", async ({ page }) => {
    const response = await page.goto("/");
    const csp = response?.headers()["content-security-policy"] || "";
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(csp).toMatch(/style-src 'self'(;|$)/);
    expect(csp).not.toContain("style-src-attr");
    expect(csp).not.toMatch(/style-src[^;]*'unsafe-inline'/);
    expect(csp).toContain("frame-ancestors 'self'");
    expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
    expect(response?.headers()["cross-origin-opener-policy"]).toBe("same-origin");
    expect(response?.headers()["cross-origin-resource-policy"]).toBe("same-origin");
    expect(response?.headers()["x-permitted-cross-domain-policies"]).toBe("none");
    await expect(page.getByRole("heading", { level: 1, name: "PowerGym" })).toBeVisible();
    await expect(page.getByLabel("Correo")).toBeVisible();
    await expect(page.getByLabel("Contraseña")).toBeVisible();
    await expect(page.getByRole("link", { name: /política de privacidad/i })).toHaveAttribute("href", "/privacidad");
    await expectNoAxeViolations(page);
  });

  test("login valida campos vacíos", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^entrar$/i }).click();
    await expect(page.locator(".auth-error")).toContainText("Ingresa tu correo y contraseña.");
  });

  test("política de privacidad pública y accesible", async ({ page }) => {
    await page.goto("/privacidad");
    await expect(page.getByRole("heading", { level: 1, name: "Política de privacidad" })).toBeVisible();
    await expect(page.getByRole("link", { name: /volver al inicio/i })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test("la CSP de la app bloquea scripts y estilos inline no autorizados", async ({ page }) => {
    const response = await page.goto("/");
    const csp = response?.headers()["content-security-policy"] || "";
    expect(csp).toContain("script-src 'self' 'nonce-");
    const body = `<!doctype html><html lang="es"><body>
      <h1>Prueba CSP</h1>
      <script>window.__xss = 1;</script>
      <img src="/imagen-que-no-existe.png" onerror="window.__xss = 2" alt="">
      <p id="inline-style" style="color: rgb(1, 2, 3)">texto</p>
    </body></html>`;
    await page.route("**/csp-test.html", (route) =>
      route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", headers: { "Content-Security-Policy": csp }, body })
    );
    await page.goto("/csp-test.html");
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => ({
      xss: (window as unknown as { __xss?: number }).__xss,
      inlineStyleColor: getComputedStyle(document.getElementById("inline-style") as HTMLElement).color,
    }));
    expect(result.xss).toBeUndefined();
    expect(result.inlineStyleColor).not.toBe("rgb(1, 2, 3)");
  });
});

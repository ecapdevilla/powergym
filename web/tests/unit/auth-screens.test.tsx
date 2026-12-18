import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginScreen, NoProfileScreen } from "@/components/auth-screens";

const signIn = vi.fn().mockResolvedValue({ error: { message: "Invalid login credentials" } });

vi.mock("@/lib/supabase/client", () => ({
  getSupabase: () => ({ auth: { signInWithPassword: signIn } }),
}));

describe("LoginScreen", () => {
  it("muestra un único h1, campos etiquetados y enlace de privacidad", () => {
    render(<LoginScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "PowerGym" })).toBeInTheDocument();
    expect(screen.getByLabelText("Correo")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /política de privacidad/i })).toHaveAttribute("href", "/privacidad");
  });

  it("valida campos vacíos antes de llamar a Supabase", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    await user.click(screen.getByRole("button", { name: /entrar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Ingresa tu correo y contraseña.");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("muestra error genérico con credenciales inválidas", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    const clave = "secreto123";
    await user.type(screen.getByLabelText("Correo"), "persona@ejemplo.com");
    await user.type(screen.getByLabelText("Contraseña"), clave);
    await user.click(screen.getByRole("button", { name: /entrar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Correo o contraseña incorrectos.");
    expect(signIn).toHaveBeenCalledWith({ email: "persona@ejemplo.com", password: clave });
  });
});

describe("NoProfileScreen", () => {
  it("explica cuando falta perfil y permite cerrar sesión", async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    render(<NoProfileScreen email="persona@ejemplo.com" reason="missing" onSignOut={onSignOut} />);
    expect(screen.getByText(/aún no tiene un perfil activo/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /cerrar sesión/i }));
    expect(onSignOut).toHaveBeenCalled();
  });
});

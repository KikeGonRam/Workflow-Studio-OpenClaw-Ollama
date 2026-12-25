import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsPage } from "../../src/pages/SettingsPage";

const available = [
  { name: "qwen2.5:0.5b", size: 0.37 },
  { name: "llama3.2:latest", size: 1.88 },
];
const respond = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const models = () => respond({ ok: true, data: { available, current: "qwen2.5:0.5b" } });
const pressed = (name) => screen.getByRole("button", { name }).getAttribute("aria-pressed");

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  globalThis.fetch = vi.fn(async () => models());
});

describe("SettingsPage", () => {
  it("marca el tema en uso y avisa del elegido", async () => {
    const onThemeChange = vi.fn();
    render(<SettingsPage theme="dark" onThemeChange={onThemeChange} />);
    expect(pressed("Oscuro")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Bosque" }));
    expect(onThemeChange).toHaveBeenCalledWith("forest");
  });

  it("cambia el modelo solo si la API lo acepta", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<SettingsPage theme="dark" onThemeChange={() => {}} />);
    await screen.findByRole("button", { name: /llama3.2/ });

    globalThis.fetch.mockResolvedValueOnce(respond({ ok: false, error: "Model not found in Ollama" }, 404));
    await userEvent.click(screen.getByRole("button", { name: /llama3.2/ }));
    await screen.findByRole("button", { name: /llama3.2/ });
    expect(pressed(/qwen/)).toBe("true");
    expect(error).toHaveBeenCalled();

    globalThis.fetch.mockResolvedValueOnce(respond({ ok: true }));
    await userEvent.click(screen.getByRole("button", { name: /llama3.2/ }));
    await screen.findByRole("button", { name: /llama3.2/ });
    expect(pressed(/llama3.2/)).toBe("true");
    expect(JSON.parse(globalThis.fetch.mock.calls.at(-1)[1].body)).toEqual({ model: "llama3.2:latest" });
  });

  it("avisa si Ollama no responde", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    globalThis.fetch.mockRejectedValue(new Error("sin red"));
    render(<SettingsPage theme="dark" onThemeChange={() => {}} />);
    expect(await screen.findByText("No hay modelos disponibles")).toBeTruthy();
  });

  it("guarda las preferencias y tolera un valor dañado", async () => {
    localStorage.setItem("app-preferences", "{roto");
    render(<SettingsPage theme="dark" onThemeChange={() => {}} />);
    await userEvent.selectOptions(screen.getByLabelText(/Items por página/), "25");
    await userEvent.click(screen.getByLabelText("Habilitar notificaciones"));
    await userEvent.click(screen.getByLabelText("Guardar estrategias automáticamente"));
    expect(JSON.parse(localStorage.getItem("app-preferences"))).toEqual({
      autoSave: false,
      enableNotifications: false,
      itemsPerPage: 25,
    });
  });
});

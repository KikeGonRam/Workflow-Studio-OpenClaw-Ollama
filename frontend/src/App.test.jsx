import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const ws = vi.hoisted(() => ({ value: { status: null, isConnected: false } }));
vi.mock("./hooks.js", () => ({
  useWebSocket: () => ws.value,
  exportPDF: vi.fn(),
  exportJSON: vi.fn(),
  copyToClipboard: vi.fn(),
}));
vi.mock("./StatsView", () => ({ StatsView: () => <div>vista-estadisticas</div> }));
vi.mock("./SettingsView", () => ({ SettingsView: () => <div>vista-configuracion</div> }));
vi.mock("./HistoryView", () => ({ HistoryView: () => <div>vista-historial</div> }));

import App from "./App";

const ok = (body) => Promise.resolve({ ok: true, json: async () => body });

beforeEach(() => {
  vi.clearAllMocks();
  ws.value = { status: null, isConnected: false };
  localStorage.clear();
  window.matchMedia = vi.fn(() => ({ matches: true }));
  globalThis.fetch = vi.fn();
});

describe("App", () => {
  it("navega entre las pestañas", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByText("Professional AI Studio")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Historial" }));
    expect(screen.getByText("vista-historial")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Estadísticas" }));
    expect(screen.getByText("vista-estadisticas")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Configuración" }));
    expect(screen.getByText("vista-configuracion")).toBeTruthy();
  });

  it("cambia el tema y lo recuerda", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    await user.click(screen.getByRole("button", { name: "Cambiar tema" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("muestra el estado real de las integraciones que llega por WebSocket", () => {
    ws.value = {
      status: { ollama: { online: true, model: "qwen2.5:0.5b", detail: "Connected" }, openclaw: { online: false, detail: "timeout" } },
      isConnected: true,
    };
    render(<App />);
    expect(screen.getByRole("img", { name: "Ollama: conectado" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "OpenClaw: sin conexión" })).toBeTruthy();
    expect(screen.getByText("timeout")).toBeTruthy();
    expect(screen.getByText(/WebSocket conectado/)).toBeTruthy();
  });

  it("consulta las integraciones al pulsar el botón y avisa si falla", async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({}) });
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Verificar estado" }));
    expect(await screen.findByText(/No se pudo consultar integraciones/)).toBeTruthy();

    globalThis.fetch.mockImplementationOnce(() =>
      ok({ ollama: { online: true, detail: "Connected" }, openclaw: { online: true, detail: "Dashboard reachable" } }),
    );
    await user.click(screen.getByRole("button", { name: "Verificar estado" }));
    expect(await screen.findByText("Dashboard reachable")).toBeTruthy();
  });

  it("genera una estrategia y muestra el contenido devuelto por la API", async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockImplementationOnce(() => ok({ ok: true, data: { content: "Plan de 90 dias" } }));
    render(<App />);
    await user.click(screen.getByRole("button", { name: /Generar propuesta/ }));
    expect(await screen.findByLabelText("Propuesta IA")).toHaveProperty("textContent", "Plan de 90 dias");

    const [url, options] = globalThis.fetch.mock.calls[0];
    expect(url).toBe("/api/ai/strategy");
    expect(JSON.parse(options.body)).toMatchObject({ audience: "fundadores y equipos de growth", tone: "ejecutivo" });
  });

  it("muestra el error devuelto por la API al generar", async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockImplementationOnce(() => ok({ ok: false, error: "Ollama caído" }));
    render(<App />);
    await user.click(screen.getByRole("button", { name: /Generar propuesta/ }));
    expect(await screen.findByText("Ollama caído")).toBeTruthy();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const ws = vi.hoisted(() => ({ value: { status: null, isConnected: false } }));
vi.mock("../../src/hooks/useWebSocket.js", () => ({ useWebSocket: () => ws.value }));
vi.mock("../../src/pages/StatsPage", () => ({ StatsPage: () => <div>vista-estadisticas</div> }));
vi.mock("../../src/pages/HistoryPage", () => ({ HistoryPage: () => <div>vista-historial</div> }));

import App from "../../src/App";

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
    expect(screen.getByRole("heading", { name: "Temas" })).toBeTruthy();
  });

  it("cambia el tema y lo recuerda", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    await user.click(screen.getByRole("button", { name: "Cambiar tema" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("aplica al arrancar el tema elegido en Configuración, y el botón sigue funcionando", async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.click(screen.getByRole("button", { name: "Configuración" }));
    await user.click(screen.getByRole("button", { name: "Océano" }));
    const accent = () => document.documentElement.style.getPropertyValue("--accent");
    expect(accent()).toBe("#0284c7");

    first.unmount();
    document.documentElement.removeAttribute("style");
    render(<App />);
    expect(accent()).toBe("#0284c7");

    await user.click(screen.getByRole("button", { name: "Cambiar tema" }));
    expect(accent()).toBe("");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("respeta el tema que guardó la versión anterior e ignora uno desconocido", () => {
    localStorage.setItem("custom-theme", "neon");
    localStorage.setItem("theme", "dark");
    const first = render(<App />);
    expect(localStorage.getItem("theme")).toBe("neon");
    first.unmount();

    localStorage.setItem("theme", "inexistente");
    render(<App />);
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("muestra el estado real de las integraciones que llega por WebSocket", () => {
    ws.value = {
      status: { ollama: { online: true, model: "qwen2.5:0.5b", detail: "Connected" }, openclaw: { online: false, detail: "timeout" } },
      isConnected: true,
    };
    render(<App />);
    expect(screen.getByText("Ollama: conectado")).toBeTruthy();
    expect(screen.getByText("OpenClaw: sin conexión")).toBeTruthy();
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

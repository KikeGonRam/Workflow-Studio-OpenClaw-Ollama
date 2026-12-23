import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("./hooks.js", () => ({
  exportPDF: vi.fn(),
  exportJSON: vi.fn(),
  copyToClipboard: vi.fn(),
}));

import { HistoryView } from "./HistoryView";
import { exportJSON, exportPDF, copyToClipboard } from "./hooks.js";

const items = [
  { id: "a1", challenge: "Crecer en redes", audience: "fundadores", tone: "ejecutivo", response: "R1", created_at: "2026-12-01T10:00:00Z" },
  { id: "b2", challenge: "Reducir costos", audience: "pymes", tone: "tecnico", response: "R2", created_at: "2026-12-02T10:00:00Z" },
];

function mockFetch(handler) {
  globalThis.fetch = vi.fn(handler);
}
const ok = (body) => Promise.resolve({ ok: true, json: async () => body });

beforeEach(() => {
  vi.clearAllMocks();
  mockFetch(() => ok({ ok: true, data: items, pagination: { total: 2 } }));
});

describe("HistoryView", () => {
  it("muestra las estrategias devueltas por la API", async () => {
    render(<HistoryView />);
    expect(await screen.findByText("fundadores")).toBeTruthy();
    expect(screen.getByText("Reducir costos")).toBeTruthy();
    expect(globalThis.fetch.mock.calls[0][0]).toContain("/strategies?limit=10&offset=0");
  });

  it("muestra un mensaje cuando no hay datos", async () => {
    mockFetch(() => ok({ ok: true, data: [], pagination: { total: 0 } }));
    render(<HistoryView />);
    expect(await screen.findByText("No hay estrategias guardadas")).toBeTruthy();
  });

  it("filtra por texto del reto o la audiencia", async () => {
    const user = userEvent.setup();
    render(<HistoryView />);
    await screen.findByText("fundadores");
    await user.type(screen.getByPlaceholderText(/Buscar/), "pymes");
    await waitFor(() => expect(screen.queryByText("fundadores")).toBeNull());
    expect(screen.getByText("pymes")).toBeTruthy();
  });

  it("exporta y copia desde los botones de cada tarjeta", async () => {
    const user = userEvent.setup();
    render(<HistoryView />);
    await screen.findByText("fundadores");
    await user.click(screen.getAllByTitle("Exportar JSON")[0]);
    await user.click(screen.getAllByTitle("Exportar PDF")[0]);
    await user.click(screen.getAllByTitle("Copiar")[0]);
    expect(exportJSON).toHaveBeenCalledWith(items[0]);
    expect(exportPDF).toHaveBeenCalledWith(items[0]);
    expect(copyToClipboard).toHaveBeenCalledWith("R1");
  });

  it("borra solo si el usuario confirma y recarga la lista", async () => {
    const user = userEvent.setup();
    render(<HistoryView />);
    await screen.findByText("fundadores");

    vi.spyOn(window, "confirm").mockReturnValueOnce(false);
    await user.click(screen.getAllByTitle("Eliminar")[0]);
    expect(globalThis.fetch.mock.calls.some((c) => c[1]?.method === "DELETE")).toBe(false);

    vi.spyOn(window, "confirm").mockReturnValueOnce(true);
    await user.click(screen.getAllByTitle("Eliminar")[0]);
    await waitFor(() =>
      expect(globalThis.fetch.mock.calls.some((c) => c[0].endsWith("/strategies/a1") && c[1]?.method === "DELETE")).toBe(true),
    );
  });

  it("pagina con los botones Anterior y Siguiente", async () => {
    mockFetch(() => ok({ ok: true, data: items, pagination: { total: 25 } }));
    const user = userEvent.setup();
    render(<HistoryView />);
    await screen.findByText("Página 1 de 3");
    await user.click(screen.getByRole("button", { name: /Siguiente/ }));
    await screen.findByText("Página 2 de 3");
    expect(globalThis.fetch.mock.calls.at(-1)[0]).toContain("offset=10");
    await user.click(screen.getByRole("button", { name: /Anterior/ }));
    await screen.findByText("Página 1 de 3");
  });

  it("no se rompe si la API falla", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFetch(() => Promise.reject(new Error("sin red")));
    render(<HistoryView />);
    expect(await screen.findByText("No hay estrategias guardadas")).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

const fakeSocket = vi.hoisted(() => {
  const handlers = {};
  return {
    handlers,
    on: vi.fn((event, fn) => {
      handlers[event] = fn;
    }),
    disconnect: vi.fn(),
  };
});
const pdf = vi.hoisted(() => ({
  setFontSize: vi.fn(),
  text: vi.fn(),
  addPage: vi.fn(),
  save: vi.fn(),
  splitTextToSize: vi.fn((text) => (text.length > 90 ? [text.slice(0, 90), text.slice(90)] : [text])),
}));

vi.mock("socket.io-client", () => ({ io: vi.fn(() => fakeSocket) }));
vi.mock("jspdf", () => ({
  default: vi.fn(function JsPdfMock() {
    return pdf;
  }),
}));

import { useWebSocket } from "../../src/hooks/useWebSocket.js";
import { copyToClipboard, exportJSON, exportPDF } from "../../src/utils/export.js";

const strategy = {
  id: "strat_1234567890_abcd",
  challenge: "Reto de prueba",
  audience: "fundadores",
  tone: "ejecutivo",
  response: "Linea 1\nLinea 2",
  created_at: "2026-12-01T10:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useWebSocket", () => {
  it("refleja conexión, desconexión y el estado recibido", () => {
    const { result, unmount } = renderHook(() => useWebSocket());
    expect(result.current.isConnected).toBe(false);
    expect(result.current.status).toBeNull();

    act(() => fakeSocket.handlers.connect());
    expect(result.current.isConnected).toBe(true);

    act(() => fakeSocket.handlers["status:update"]({ ollama: { online: true } }));
    expect(result.current.status).toEqual({ ollama: { online: true } });

    act(() => fakeSocket.handlers.disconnect());
    expect(result.current.isConnected).toBe(false);

    unmount();
    expect(fakeSocket.disconnect).toHaveBeenCalled();
  });
});

describe("exportPDF", () => {
  it("escribe los datos de la estrategia y guarda con el id recortado", () => {
    exportPDF(strategy);
    const written = pdf.text.mock.calls.map((c) => c[0]);
    expect(written).toContain("Estrategia: fundadores");
    expect(written).toContain("Reto: Reto de prueba");
    expect(written).toContain("Linea 2");
    expect(pdf.save).toHaveBeenCalledWith("estrategia_strat_12.pdf");
  });

  it("parte los renglones que no caben en el ancho", () => {
    exportPDF({ ...strategy, response: "x".repeat(150) });
    const written = pdf.text.mock.calls.map((c) => c[0]);
    expect(written).toContain("x".repeat(90));
    expect(written).toContain("x".repeat(60));
  });

  it("añade páginas cuando el texto no cabe", () => {
    exportPDF({ ...strategy, response: Array.from({ length: 80 }, (_, i) => `l${i}`).join("\n") });
    expect(pdf.addPage).toHaveBeenCalled();
  });
});

describe("exportJSON", () => {
  it("descarga un archivo con el contenido serializado", () => {
    const create = vi.fn(() => "blob:fake");
    const revoke = vi.fn();
    globalThis.URL.createObjectURL = create;
    globalThis.URL.revokeObjectURL = revoke;
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    exportJSON(strategy);

    expect(create).toHaveBeenCalledWith(expect.any(Blob));
    expect(click).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledWith("blob:fake");
  });
});

describe("copyToClipboard", () => {
  it("escribe el texto en el portapapeles", () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    copyToClipboard("hola");
    expect(writeText).toHaveBeenCalledWith("hola");
  });
});

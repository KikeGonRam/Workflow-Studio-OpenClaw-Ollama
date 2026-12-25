import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const charts = vi.hoisted(() => ({}));
vi.mock("react-chartjs-2", () => {
  const capture = (name) => (props) => {
    charts[name] = props;
    return <div>{name}</div>;
  };
  return { Line: capture("linea"), Bar: capture("barras"), Doughnut: capture("dona") };
});

import { StatsPage } from "../../src/pages/StatsPage";

const stats = {
  total: 7,
  by_audience: [{ audience: "pymes", count: 5 }, { audience: "fundadores", count: 2 }],
  by_tone: [{ tone: "ejecutivo", count: 7 }],
  trend_30days: [{ date: "2026-12-01", count: 3 }, { date: "2026-12-02", count: 4 }, { date: "2026-12-05", count: 0 }],
};

beforeEach(() => {
  vi.restoreAllMocks();
  document.documentElement.style.setProperty("--text-primary", "#e5e7eb");
});

describe("StatsPage", () => {
  it("muestra los totales y reparte los datos en las gráficas", async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => ({ ok: true, data: stats }) }));
    render(<StatsPage theme="dark" />);
    expect((await screen.findByText("Estrategias generadas")).previousSibling.textContent).toBe("7");
    expect(screen.getByText("Audiencias únicas").previousSibling.textContent).toBe("2");
    expect(screen.getByText("Días con actividad (30d)").previousSibling.textContent).toBe("3");
    expect(charts.dona.data.labels).toEqual(["pymes", "fundadores"]);
    expect(charts.linea.data.datasets[0].data).toEqual([3, 4, 0]);
    expect(charts.linea.data.labels[0]).toMatch(/^1 dic/);
  });

  it("da a las gráficas colores resueltos: el canvas no entiende var()", async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => ({ ok: true, data: stats }) }));
    render(<StatsPage theme="dark" />);
    await screen.findByText("linea");
    expect(charts.linea.options.plugins.legend.labels.color).toBe("#e5e7eb");
    expect(charts.dona.options.plugins.legend.labels.color).toBe("#e5e7eb");
    expect(JSON.stringify([charts.linea, charts.barras, charts.dona])).not.toContain("var(--");
  });

  it("avisa si la API falla", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    globalThis.fetch = vi.fn(async () => ({ ok: false, json: async () => ({ ok: false, error: "x" }) }));
    render(<StatsPage theme="dark" />);
    expect(await screen.findByText("Error cargando stats")).toBeTruthy();
  });
});

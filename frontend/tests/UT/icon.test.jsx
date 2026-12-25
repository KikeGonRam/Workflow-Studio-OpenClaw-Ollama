import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Icon, StatusDot, ICON_NAMES } from "../../src/components/ui/Icon";

describe("Icon", () => {
  it("dibuja un SVG para cada nombre conocido", () => {
    for (const name of ICON_NAMES) {
      const { container, unmount } = render(<Icon name={name} />);
      expect(container.querySelector("svg path")).not.toBeNull();
      unmount();
    }
  });

  it("no dibuja nada si el nombre no existe", () => {
    const { container } = render(<Icon name="inexistente" />);
    expect(container.firstChild).toBeNull();
  });

  it("es decorativo por defecto y accesible si lleva título", () => {
    const { container, rerender } = render(<Icon name="check" />);
    expect(container.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
    rerender(<Icon name="check" title="Listo" />);
    expect(container.querySelector("svg title").textContent).toBe("Listo");
    expect(container.querySelector("svg").hasAttribute("aria-hidden")).toBe(false);
  });
});

describe("StatusDot", () => {
  it("indica el estado con texto accesible", () => {
    const { rerender } = render(<StatusDot ok label="Ollama" />);
    expect(screen.getByText("Ollama: conectado")).toBeTruthy();
    rerender(<StatusDot ok={false} label="Ollama" />);
    expect(screen.getByText("Ollama: sin conexión")).toBeTruthy();
  });
});

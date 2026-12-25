import { Icon } from "../ui/Icon";

const CAPABILITIES = [
  "Generación de estrategias con IA local",
  "Historial con búsqueda y paginación",
  "Gráficos de estadísticas (30 días)",
  "Exportar a PDF y JSON",
  "6 temas personalizables",
  "WebSocket en tiempo real",
];

export function CapabilitiesCard() {
  return (
    <article className="card">
      <h2>
        <Icon name="zap" />
        Capacidades del stack
      </h2>
      <ul>
        {CAPABILITIES.map((item) => (
          <li key={item}>
            <Icon name="check" />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}

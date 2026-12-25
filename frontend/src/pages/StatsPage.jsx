import { ArcElement, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { buildAudience, buildOptions, buildTone, buildTrend, readChartColors } from "../components/stats/chartData.js";
import { Icon } from "../components/ui/Icon";
import { useStats } from "../hooks/useStats.js";

Chart.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

export function StatsPage({ theme }) {
  const { stats, loading } = useStats();

  if (loading) return <p style={{ textAlign: "center" }}>Cargando estadísticas...</p>;
  if (!stats) return <p style={{ textAlign: "center", color: "var(--error)" }}>Error cargando stats</p>;

  const colors = readChartColors();
  const options = buildOptions(colors);
  const totals = [
    ["Estrategias generadas", stats.total],
    ["Audiencias únicas", stats.by_audience.length],
    ["Tonos utilizados", stats.by_tone.length],
    ["Días con actividad (30d)", stats.trend_30days.length],
  ];

  return (
    <div className="stats-view">
      <h2>
        <Icon name="chart" />
        Estadísticas
      </h2>

      <div className="stats-grid">
        {totals.map(([label, value]) => (
          <div key={label} className="stat-card">
            <h3>{value}</h3>
            <p>{label}</p>
          </div>
        ))}
      </div>

      {/* Al cambiar de tema se vuelven a dibujar con los colores nuevos. */}
      <div className="charts-grid" key={theme}>
        <div className="chart-container">
          <h4>Tendencia últimos 30 días</h4>
          <Line data={buildTrend(stats.trend_30days, colors)} options={options.axes} />
        </div>
        <div className="chart-container">
          <h4>Distribución por audiencia</h4>
          <Doughnut data={buildAudience(stats.by_audience)} options={options.share} />
        </div>
        <div className="chart-container">
          <h4>Distribución por tono</h4>
          <Bar data={buildTone(stats.by_tone)} options={options.axes} />
        </div>
      </div>
    </div>
  );
}

const AUDIENCE_COLORS = [
  "rgba(37, 99, 235, 0.8)",
  "rgba(16, 185, 129, 0.8)",
  "rgba(245, 158, 11, 0.8)",
  "rgba(239, 68, 68, 0.8)",
  "rgba(139, 92, 246, 0.8)",
];
const TONE_COLORS = [
  "rgba(59, 130, 246, 0.8)",
  "rgba(6, 182, 212, 0.8)",
  "rgba(168, 85, 247, 0.8)",
  "rgba(244, 63, 94, 0.8)",
];

/**
 * Colores del tema actual. Chart.js dibuja en un canvas, que no entiende `var(--x)`:
 * hay que darle el valor ya resuelto.
 */
export function readChartColors(root = document.documentElement) {
  const styles = getComputedStyle(root);
  const read = (name) => styles.getPropertyValue(name).trim();
  return {
    accent: read("--accent"),
    text: read("--text-primary"),
    ticks: read("--text-secondary"),
    grid: read("--border-light"),
  };
}

// La API devuelve el día como AAAA-MM-DD, que `Date` toma como UTC: se muestra también en UTC
// para que no salga el día anterior.
const dayLabel = (day) =>
  new Date(day).toLocaleDateString("es-ES", { month: "short", day: "numeric", timeZone: "UTC" });

export function buildTrend(rows, colors) {
  return {
    labels: rows.map((row) => dayLabel(row.date)),
    datasets: [
      {
        label: "Estrategias generadas",
        data: rows.map((row) => row.count),
        borderColor: colors.accent,
        backgroundColor: "rgba(37, 99, 235, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  };
}

const buildShare = (label, rows, key, palette) => ({
  labels: rows.map((row) => row[key]),
  datasets: [{ label, data: rows.map((row) => row.count), backgroundColor: palette }],
});

export const buildAudience = (rows) => buildShare("Por audiencia", rows, "audience", AUDIENCE_COLORS);
export const buildTone = (rows) => buildShare("Por tono", rows, "tone", TONE_COLORS);

export function buildOptions(colors) {
  const axis = { ticks: { color: colors.ticks }, grid: { color: colors.grid } };
  const base = { responsive: true, maintainAspectRatio: true };
  return {
    axes: { ...base, plugins: { legend: { labels: { color: colors.text } } }, scales: { x: axis, y: axis } },
    // Una dona no tiene ejes.
    share: { ...base, plugins: { legend: { position: "bottom", labels: { color: colors.text } } } },
  };
}

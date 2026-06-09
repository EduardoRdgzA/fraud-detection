declare const Plotly: any;

export const PLOT_COLORS = {
  bg: "rgba(0,0,0,0)",
  text: "#9aa3ad",
  grid: "#262d36",
  accent: "#4f8cff",
  accentDim: "#2c4d8a",
  good: "#3fb86c",
  warn: "#e0a23c",
  bad: "#e25c5c",
};

export const baseLayout = (overrides: Record<string, any> = {}): Record<string, any> => ({
  paper_bgcolor: PLOT_COLORS.bg,
  plot_bgcolor: PLOT_COLORS.bg,
  font: { color: PLOT_COLORS.text, family: "ui-monospace, SF Mono, Menlo, monospace", size: 11 },
  margin: { t: 20, b: 40, l: 50, r: 20 },
  xaxis: {
    gridcolor: PLOT_COLORS.grid,
    linecolor: PLOT_COLORS.grid,
    zerolinecolor: PLOT_COLORS.grid,
    ...(overrides.xaxis ?? {}),
  },
  yaxis: {
    gridcolor: PLOT_COLORS.grid,
    linecolor: PLOT_COLORS.grid,
    zerolinecolor: PLOT_COLORS.grid,
    ...(overrides.yaxis ?? {}),
  },
  ...Object.fromEntries(Object.entries(overrides).filter(([k]) => !["xaxis", "yaxis"].includes(k))),
});

export const baseConfig = { displayModeBar: false, responsive: true };

export const getPlotly = (): any => (globalThis as any).Plotly;

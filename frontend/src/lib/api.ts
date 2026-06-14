import type { Lang } from "../i18n/ui";

const API_BASE = "/api";

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export interface Metrics {
  auc_roc_baseline: number;
  auc_pr_baseline: number;
  auc_roc_final: number;
  auc_pr_final: number;
  best_params: Record<string, number>;
  class_ratio: number;
}

export interface PredictionRow {
  y_true: number;
  y_prob: number;
}

export interface PredictionsPayload {
  rows: PredictionRow[];
}

export interface ShapPayload {
  shap_values: number[][];
  feature_names: string[];
  base_value: number;
}

export interface KeyFeature {
  name: string;
  value: string;
}

export interface ReasonItem {
  feature: string;
  contribution: number;
  direction: "fraud" | "legit";
}

export interface ExampleCase {
  label: string;
  probability: number;
  verdict: string;
  key_features: KeyFeature[];
  top_reasons: ReasonItem[];
}

export interface ExamplesPayload {
  cases: ExampleCase[];
}

export const fetchMetrics = () => getJSON<Metrics>("/metrics");
export const fetchPredictions = () => getJSON<PredictionsPayload>("/predictions");
export const fetchShap = () => getJSON<ShapPayload>("/shap");
export const fetchExamples = (lang: Lang = "es") =>
  getJSON<ExamplesPayload>(`/examples?lang=${lang}`);

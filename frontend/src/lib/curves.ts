import type { PredictionRow } from "./api";

export interface ROCCurve {
  fpr: number[];
  tpr: number[];
}

export interface PRCurve {
  precision: number[];
  recall: number[];
}

export interface ConfusionMatrix {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export function rocCurve(rows: PredictionRow[]): ROCCurve {
  const sorted = [...rows].sort((a, b) => b.y_prob - a.y_prob);
  const pos = sorted.reduce((s, r) => s + r.y_true, 0);
  const neg = sorted.length - pos;
  const fpr: number[] = [0];
  const tpr: number[] = [0];
  let tp = 0;
  let fp = 0;
  let prev = Number.POSITIVE_INFINITY;
  for (const r of sorted) {
    if (r.y_prob !== prev) {
      fpr.push(fp / Math.max(neg, 1));
      tpr.push(tp / Math.max(pos, 1));
      prev = r.y_prob;
    }
    if (r.y_true === 1) tp += 1;
    else fp += 1;
  }
  fpr.push(fp / Math.max(neg, 1));
  tpr.push(tp / Math.max(pos, 1));
  return { fpr, tpr };
}

export function prCurve(rows: PredictionRow[]): PRCurve {
  const sorted = [...rows].sort((a, b) => b.y_prob - a.y_prob);
  const pos = sorted.reduce((s, r) => s + r.y_true, 0);
  const precision: number[] = [];
  const recall: number[] = [];
  let tp = 0;
  let fp = 0;
  let prev = Number.POSITIVE_INFINITY;
  for (const r of sorted) {
    if (r.y_prob !== prev && tp + fp > 0) {
      precision.push(tp / (tp + fp));
      recall.push(tp / Math.max(pos, 1));
      prev = r.y_prob;
    }
    if (r.y_true === 1) tp += 1;
    else fp += 1;
  }
  if (tp + fp > 0) {
    precision.push(tp / (tp + fp));
    recall.push(tp / Math.max(pos, 1));
  }
  return { precision, recall };
}

export function confusion(rows: PredictionRow[], threshold: number): ConfusionMatrix {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const r of rows) {
    const pred = r.y_prob >= threshold ? 1 : 0;
    if (r.y_true === 1 && pred === 1) tp += 1;
    else if (r.y_true === 0 && pred === 1) fp += 1;
    else if (r.y_true === 0 && pred === 0) tn += 1;
    else fn += 1;
  }
  return { tp, fp, tn, fn };
}

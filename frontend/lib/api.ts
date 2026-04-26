export interface EvaluationSummary {
  id: number;
  name: string;
  task_type: "classification" | "regression";
  num_samples: number;
  created_at: string;
  accuracy: number | null;
  f1: number | null;
  r2: number | null;
}

export interface EvaluationResult extends EvaluationSummary {
  precision: number | null;
  recall: number | null;
  roc_auc: number | null;
  confusion_matrix: number[][] | null;
  class_labels: string[] | null;
  mse: number | null;
  mae: number | null;
}

const BASE = "/api/backend/evaluations";

export async function listEvaluations(): Promise<EvaluationSummary[]> {
  const res = await fetch(BASE, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch evaluations");
  return res.json();
}

export async function getEvaluation(id: number): Promise<EvaluationResult> {
  const res = await fetch(`${BASE}/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Evaluation not found");
  return res.json();
}

export async function createEvaluation(
  name: string,
  taskType: "classification" | "regression",
  modelFile: File,
  dataset: File
): Promise<EvaluationResult> {
  const form = new FormData();
  form.append("name", name);
  form.append("task_type", taskType);
  form.append("model_file", modelFile);
  form.append("dataset", dataset);

  const res = await fetch(BASE, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail ?? "Evaluation failed");
  }
  return res.json();
}

export async function deleteEvaluation(id: number): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Delete failed");
}

export function pct(v: number | null): string {
  return v != null ? `${(v * 100).toFixed(2)}%` : "—";
}

export function num(v: number | null, dp = 4): string {
  return v != null ? v.toFixed(dp) : "—";
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getEvaluation, pct, num } from "@/lib/api";
import MetricCard from "@/components/MetricCard";
import ConfusionMatrix from "@/components/ConfusionMatrix";

export default async function EvaluationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let ev;
  try {
    ev = await getEvaluation(Number(id));
  } catch {
    notFound();
  }

  const isClassification = ev.task_type === "classification";

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft size={14} /> Back to history
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">{ev.name}</h1>
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
              isClassification ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {ev.task_type}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-400">
          {ev.num_samples} samples · {new Date(ev.created_at).toLocaleString()}
        </p>
      </div>

      {isClassification ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Accuracy" value={pct(ev.accuracy)} color="indigo" />
            <MetricCard label="F1 Score" value={pct(ev.f1)} color="emerald" />
            <MetricCard label="Precision" value={pct(ev.precision)} color="sky" />
            <MetricCard label="Recall" value={pct(ev.recall)} color="amber" />
          </div>
          {ev.roc_auc != null && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard label="ROC AUC" value={num(ev.roc_auc)} color="rose" />
            </div>
          )}
          {ev.confusion_matrix && ev.class_labels && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold">Confusion Matrix</h2>
              <ConfusionMatrix matrix={ev.confusion_matrix} labels={ev.class_labels} />
            </div>
          )}
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="R² Score" value={num(ev.r2)} color="indigo" />
          <MetricCard label="MAE" value={num(ev.mae)} color="emerald" />
          <MetricCard label="MSE" value={num(ev.mse)} color="amber" />
        </div>
      )}
    </div>
  );
}

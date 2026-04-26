import Link from "next/link";
import { Trash2, ChevronRight, FlaskConical } from "lucide-react";
import { listEvaluations, pct, num } from "@/lib/api";
import DeleteButton from "./DeleteButton";

export default async function HomePage() {
  let evaluations = [];
  try {
    evaluations = await listEvaluations();
  } catch {
    // backend may not be running yet
  }

  if (evaluations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <FlaskConical size={56} className="mb-4 text-indigo-300" />
        <h2 className="text-2xl font-bold text-gray-700">No evaluations yet</h2>
        <p className="mt-2 text-gray-400">Upload a model and dataset to get started.</p>
        <Link
          href="/evaluations/new"
          className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          + New Evaluation
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Evaluation History</h1>
        <Link
          href="/evaluations/new"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          + New Evaluation
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-widest text-gray-400">
            <tr>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Task</th>
              <th className="px-6 py-3 text-right">Samples</th>
              <th className="px-6 py-3 text-right">Accuracy / R²</th>
              <th className="px-6 py-3 text-right">F1 / —</th>
              <th className="px-6 py-3 text-left">Date</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {evaluations.map((ev) => (
              <tr key={ev.id} className="group hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-800">
                  <Link href={`/evaluations/${ev.id}`} className="hover:text-indigo-600 flex items-center gap-1">
                    {ev.name}
                    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ev.task_type === "classification"
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {ev.task_type}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-gray-500">{ev.num_samples}</td>
                <td className="px-6 py-4 text-right font-mono font-semibold text-gray-700">
                  {ev.task_type === "classification" ? pct(ev.accuracy) : num(ev.r2)}
                </td>
                <td className="px-6 py-4 text-right font-mono text-gray-500">
                  {ev.task_type === "classification" ? pct(ev.f1) : "—"}
                </td>
                <td className="px-6 py-4 text-gray-400">
                  {new Date(ev.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <DeleteButton id={ev.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

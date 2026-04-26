interface Props {
  label: string;
  value: string;
  color?: string;
}

export default function MetricCard({ label, value, color = "indigo" }: Props) {
  const ring: Record<string, string> = {
    indigo: "border-indigo-500 text-indigo-600",
    emerald: "border-emerald-500 text-emerald-600",
    amber: "border-amber-500 text-amber-600",
    rose: "border-rose-500 text-rose-600",
    sky: "border-sky-500 text-sky-600",
  };

  return (
    <div className={`rounded-2xl border-l-4 bg-white p-5 shadow-sm ${ring[color] ?? ring.indigo}`}>
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${ring[color]?.split(" ")[1]}`}>{value}</p>
    </div>
  );
}

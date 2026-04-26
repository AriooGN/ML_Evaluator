"use client";

interface Props {
  matrix: number[][];
  labels: string[];
}

export default function ConfusionMatrix({ matrix, labels }: Props) {
  const max = Math.max(...matrix.flat());

  function opacity(v: number) {
    if (max === 0) return 0;
    return 0.1 + (v / max) * 0.85;
  }

  return (
    <div className="overflow-x-auto">
      <p className="mb-2 text-xs text-gray-400 uppercase tracking-widest font-semibold">
        Confusion Matrix — rows: actual, cols: predicted
      </p>
      <table className="border-collapse text-sm">
        <thead>
          <tr>
            <th className="p-2" />
            {labels.map((l) => (
              <th key={l} className="p-2 text-center font-semibold text-gray-500">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, ri) => (
            <tr key={ri}>
              <td className="pr-3 text-right font-semibold text-gray-500">{labels[ri]}</td>
              {row.map((val, ci) => {
                const isCorrect = ri === ci;
                return (
                  <td key={ci} className="p-1">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-lg font-bold text-white transition-all`}
                      style={{
                        backgroundColor: isCorrect
                          ? `rgba(79,70,229,${opacity(val)})`
                          : `rgba(239,68,68,${opacity(val)})`,
                      }}
                    >
                      {val}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, AlertCircle, Loader2 } from "lucide-react";
import { createEvaluation } from "@/lib/api";

export default function EvaluationForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [taskType, setTaskType] = useState<"classification" | "regression">("classification");
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [dataset, setDataset] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const modelRef = useRef<HTMLInputElement>(null);
  const dataRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!modelFile || !dataset) return;
    setLoading(true);
    setError(null);
    try {
      const result = await createEvaluation(name || modelFile.name, taskType, modelFile, dataset);
      router.push(`/evaluations/${result.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  function FileDropZone({
    label,
    accept,
    file,
    onFile,
    inputRef,
  }: {
    label: string;
    accept: string;
    file: File | null;
    onFile: (f: File) => void;
    inputRef: React.RefObject<HTMLInputElement | null>;
  }) {
    function onDrop(e: React.DragEvent) {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) onFile(f);
    }

    return (
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
        {file ? (
          <>
            <FileText size={28} className="text-indigo-500" />
            <p className="font-medium text-indigo-700">{file.name}</p>
            <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB — click to replace</p>
          </>
        ) : (
          <>
            <Upload size={28} className="text-gray-400" />
            <p className="font-medium text-gray-600">{label}</p>
            <p className="text-xs text-gray-400">drag & drop or click</p>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">Evaluation name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My model v1"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">Task type</label>
        <div className="flex gap-3">
          {(["classification", "regression"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTaskType(t)}
              className={`rounded-lg border px-5 py-2 text-sm font-medium capitalize transition-colors ${
                taskType === t
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-gray-300 bg-white text-gray-600 hover:border-indigo-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-gray-700">
            Model file <span className="font-normal text-gray-400">(.pkl)</span>
          </label>
          <FileDropZone
            label="Drop your .pkl model"
            accept=".pkl"
            file={modelFile}
            onFile={setModelFile}
            inputRef={modelRef}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-gray-700">
            Dataset <span className="font-normal text-gray-400">(.csv with a &quot;label&quot; column)</span>
          </label>
          <FileDropZone
            label="Drop your .csv dataset"
            accept=".csv"
            file={dataset}
            onFile={setDataset}
            inputRef={dataRef}
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!modelFile || !dataset || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Evaluating…
          </>
        ) : (
          "Run Evaluation"
        )}
      </button>
    </form>
  );
}

import EvaluationForm from "@/components/EvaluationForm";

export default function NewEvaluationPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold">New Evaluation</h1>
      <p className="mb-8 text-gray-400 text-sm">
        Upload a scikit-learn <code className="rounded bg-gray-100 px-1">.pkl</code> model and a{" "}
        <code className="rounded bg-gray-100 px-1">.csv</code> dataset with a{" "}
        <code className="rounded bg-gray-100 px-1">label</code> column.
      </p>
      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <EvaluationForm />
      </div>
    </div>
  );
}

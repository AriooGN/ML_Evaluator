import Link from "next/link";
import { BarChart2 } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-indigo-600 text-lg">
          <BarChart2 size={22} />
          ML Evaluator
        </Link>
        <div className="flex gap-6 text-sm font-medium text-gray-600">
          <Link href="/" className="hover:text-indigo-600 transition-colors">
            History
          </Link>
          <Link
            href="/evaluations/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 transition-colors"
          >
            + New Evaluation
          </Link>
        </div>
      </div>
    </nav>
  );
}

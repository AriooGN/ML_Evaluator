"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { deleteEvaluation } from "@/lib/api";

export default function DeleteButton({ id }: { id: number }) {
  const router = useRouter();

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm("Delete this evaluation?")) return;
    await deleteEvaluation(id);
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      className="rounded-lg p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition-colors"
      title="Delete"
    >
      <Trash2 size={15} />
    </button>
  );
}

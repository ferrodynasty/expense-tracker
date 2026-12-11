"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ExpenseDetails({ id }) {
  const router = useRouter();
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/expenses/${id}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load expense");
        setExpense(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function deleteExpense() {
    if (!window.confirm("Delete this expense?")) return;
    try {
      const response = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete expense");
      router.push("/expenses");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading...</div>;
  if (error) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>;
  if (!expense) return null;

  return (
    <>
      <Link href="/expenses" className="text-sm font-semibold text-emerald-700">← Back to expenses</Link>
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-500">{expense.category}</p>
            <h1 className="mt-1 break-words text-3xl font-bold text-slate-900">{expense.title}</h1>
          </div>
          <p className="shrink-0 text-2xl font-bold text-emerald-700">Rs. {Number(expense.amount).toLocaleString("en-IN")}</p>
        </div>
        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-500">Date</dt><dd className="mt-1 font-semibold">{new Date(expense.date).toLocaleDateString("en-IN")}</dd></div>
          <div><dt className="text-sm text-slate-500">Payment Method</dt><dd className="mt-1 font-semibold">{expense.paymentMethod}</dd></div>
        </dl>
        {expense.note && <div className="mt-6"><p className="text-sm text-slate-500">Note</p><p className="mt-1 text-slate-700">{expense.note}</p></div>}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href={`/expenses/${id}/edit`} className="rounded-lg bg-blue-600 px-4 py-2.5 text-center font-semibold text-white hover:bg-blue-700">Edit</Link>
          <button onClick={deleteExpense} className="rounded-lg border border-red-200 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50">Delete</button>
        </div>
      </div>
    </>
  );
}

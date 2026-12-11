"use client";

import { useEffect, useState } from "react";
import ExpenseForm from "@/components/ExpenseForm";

export default function EditExpense({ id }) {
  const [expense, setExpense] = useState(null);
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
      }
    }
    load();
  }, [id]);

  if (error) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>;
  if (!expense) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading...</div>;
  return <ExpenseForm expense={expense} method="PUT" />;
}

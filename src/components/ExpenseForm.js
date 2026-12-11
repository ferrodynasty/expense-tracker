"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const categories = ["Food", "Travel", "Shopping", "Bills", "Health", "Other"];
const paymentMethods = ["Cash", "UPI", "Card"];

function toDateInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function ExpenseForm({ expense, method = "POST" }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: expense?.title || "",
    amount: expense?.amount || "",
    category: expense?.category || "Food",
    paymentMethod: expense?.paymentMethod || "Cash",
    date: toDateInput(expense?.date),
    note: expense?.note || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Title is required.");
    if (!form.amount || Number(form.amount) < 1) return setError("Amount must be at least 1.");
    if (!form.date) return setError("Date is required.");

    setSaving(true);
    try {
      const url = expense ? `/api/expenses/${expense._id}` : "/api/expenses";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save expense");
      router.push(expense ? `/expenses/${expense._id}` : "/expenses");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div>
        <label className="text-sm font-semibold text-slate-700" htmlFor="title">Title</label>
        <input id="title" name="title" value={form.title} onChange={changeField} placeholder="e.g. Groceries" className={inputClass} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700" htmlFor="amount">Amount (Rs.)</label>
          <input id="amount" name="amount" type="number" min="1" step="1" value={form.amount} onChange={changeField} className={inputClass} />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700" htmlFor="date">Date</label>
          <input id="date" name="date" type="date" value={form.date} onChange={changeField} className={inputClass} />
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700" htmlFor="category">Category</label>
          <select id="category" name="category" value={form.category} onChange={changeField} className={inputClass}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700" htmlFor="paymentMethod">Payment Method</label>
          <select id="paymentMethod" name="paymentMethod" value={form.paymentMethod} onChange={changeField} className={inputClass}>
            {paymentMethods.map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700" htmlFor="note">Note (optional)</label>
        <textarea id="note" name="note" rows="3" value={form.note} onChange={changeField} placeholder="Extra details..." className={inputClass} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={saving} className="w-full rounded-lg bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto">
          {saving ? "Saving..." : expense ? "Update Expense" : "Add Expense"}
        </button>
        <button type="button" onClick={() => router.back()} className="w-full rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto">Cancel</button>
      </div>
    </form>
  );
}

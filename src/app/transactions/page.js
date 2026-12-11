"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ExpenseTable from "@/components/ExpenseTable";
import Navbar from "@/components/Navbar";

const categories = ["All", "Food", "Travel", "Shopping", "Bills", "Health", "Other"];

const sortComparators = {
  newest: (first, second) => new Date(second.date) - new Date(first.date),
  oldest: (first, second) => new Date(first.date) - new Date(second.date),
  amountHigh: (first, second) => Number(second.amount) - Number(first.amount),
  amountLow: (first, second) => Number(first.amount) - Number(second.amount),
  title: (first, second) => first.title.localeCompare(second.title),
};

export default function TransactionsPage() {
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const response = await fetch("/api/expenses", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load expenses");
        setExpenses(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }

    loadExpenses();
  }, []);

  async function deleteExpense(id) {
    if (!window.confirm("Delete this expense?")) return;
    setError("");

    try {
      const response = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete expense");
      setExpenses((current) => current.filter((expense) => expense._id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const invalidDateRange = startDate && endDate && startDate > endDate;
  const filtered = expenses.filter((expense) => {
    const matchesCategory = category === "All" || expense.category === category;
    const expenseDate = new Date(expense.date).toISOString().slice(0, 10);
    const matchesStartDate = !startDate || expenseDate >= startDate;
    const matchesEndDate = !endDate || expenseDate <= endDate;
    return matchesCategory && matchesStartDate && matchesEndDate && !invalidDateRange;
  });
  const sortedExpenses = [...filtered].sort(sortComparators[sortOrder]);

  return (
    <main className="min-h-screen md:pl-64">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500">All your spending</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">Transactions</h1>
          </div>
          <Link href="/expenses/new" className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700">
            + Add Expense
          </Link>
        </div>

        <div className="mb-4 grid gap-4 xl:grid-cols-[auto_1fr] xl:items-end">
          <p className="text-sm text-slate-500">{filtered.length} transactions</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <label className="min-w-0 text-sm font-semibold text-slate-600">
              <span className="block">Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-700"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>{item === "All" ? "All categories" : item}</option>
                ))}
              </select>
            </label>
            <label className="min-w-0 text-sm font-semibold text-slate-600">
              <span className="block">From date</span>
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
                className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-700"
              />
            </label>
            <label className="min-w-0 text-sm font-semibold text-slate-600">
              <span className="block">To date</span>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-700"
              />
            </label>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
                className="justify-self-start rounded-lg px-2 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                Clear dates
              </button>
            )}
            <label className="min-w-0 text-sm font-semibold text-slate-600">
              <span className="block">Sort by</span>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-700"
              >
                <option value="newest">Date: newest first</option>
                <option value="oldest">Date: oldest first</option>
                <option value="amountHigh">Amount: high to low</option>
                <option value="amountLow">Amount: low to high</option>
                <option value="title">Title: A to Z</option>
              </select>
            </label>
          </div>
        </div>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div>}
        {invalidDateRange && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            The start date must be on or before the end date.
          </div>
        )}
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading...</div>
        ) : sortedExpenses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="font-semibold text-slate-700">No transactions found</p>
            <Link href="/expenses/new" className="mt-2 inline-block text-sm font-semibold text-emerald-700">Add an expense</Link>
          </div>
        ) : (
          <ExpenseTable expenses={sortedExpenses} onDelete={deleteExpense} />
        )}
      </div>
    </main>
  );
}

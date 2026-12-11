"use client";

import { useEffect, useState } from "react";

const statusStyles = {
  green: {
    card: "border-emerald-200 bg-emerald-50",
    text: "text-emerald-700",
    bar: "bg-emerald-500",
    message: "Within limit",
  },
  yellow: {
    card: "border-yellow-300 bg-yellow-50",
    text: "text-yellow-800",
    bar: "bg-yellow-500",
    message: "Getting close to your limit",
  },
  orange: {
    card: "border-orange-300 bg-orange-50",
    text: "text-orange-800",
    bar: "bg-orange-500",
    message: "Almost at your limit",
  },
  red: {
    card: "border-red-300 bg-red-50",
    text: "text-red-700",
    bar: "bg-red-500",
    message: "Expense limit reached",
  },
  neutral: {
    card: "border-slate-200 bg-white",
    text: "text-slate-800",
    bar: "bg-slate-400",
    message: "Set a limit to track spending",
  },
};

const budgetPeriods = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};

const budgetPeriodForTimeframe = {
  day: "daily",
  week: "weekly",
  month: "monthly",
  year: "yearly",
};

const timeframeForBudgetPeriod = {
  daily: "day",
  weekly: "week",
  monthly: "month",
  yearly: "year",
};

const emptyLimits = { daily: "", weekly: "", monthly: "", yearly: "" };

export default function ExpenseBudgetCard({ total, periodLabel, budgetTotals, timeframe, onPeriodChange }) {
  const [limits, setLimits] = useState(emptyLimits);
  const [draft, setDraft] = useState("");
  const [draftPeriod, setDraftPeriod] = useState(budgetPeriodForTimeframe[timeframe]);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLimit() {
      try {
        const savedLimits = window.localStorage.getItem("expenseLimits");
        if (savedLimits) {
          const parsedLimits = JSON.parse(savedLimits);
          const loadedLimits = Object.fromEntries(
            Object.keys(budgetPeriods).map((period) => {
              const amount = Number(parsedLimits[period]);
              return [period, Number.isFinite(amount) && amount > 0 ? String(amount) : ""];
            })
          );
          setLimits(loadedLimits);
        } else {
          const legacyLimit = window.localStorage.getItem("expenseLimit") || "";
          const savedPeriod = window.localStorage.getItem("expenseLimitPeriod") || "monthly";
          if (Object.keys(budgetPeriods).includes(savedPeriod) && Number(legacyLimit) > 0) {
            setLimits({ ...emptyLimits, [savedPeriod]: legacyLimit });
          }
        }
      } catch {
        setError("Could not load the saved expense limits from this browser.");
      }
    }
    loadLimit();
  }, []);

  const activePeriod = budgetPeriodForTimeframe[timeframe];
  const limit = limits[activePeriod];
  const numericLimit = Number(limit);
  const periodTotal = budgetTotals[activePeriod];
  const percentage = numericLimit > 0 ? (periodTotal / numericLimit) * 100 : 0;
  const status = !limit ? "neutral" : percentage >= 100 ? "red" : percentage >= 90 ? "orange" : percentage >= 60 ? "yellow" : "green";
  const styles = statusStyles[status];

  function openSettings() {
    setDraft(limits[activePeriod]);
    setDraftPeriod(activePeriod);
    setError("");
    setIsEditing((current) => !current);
  }

  function saveLimit(event) {
    event.preventDefault();
    const newLimit = Number(draft);
    if (!Number.isFinite(newLimit) || newLimit <= 0) {
      setError("Enter a limit greater than zero.");
      return;
    }

    try {
      const updatedLimits = { ...limits, [draftPeriod]: String(newLimit) };
      window.localStorage.setItem("expenseLimits", JSON.stringify(updatedLimits));
      setLimits(updatedLimits);
      onPeriodChange(timeframeForBudgetPeriod[draftPeriod]);
      setIsEditing(false);
      setError("");
    } catch {
      setError("Could not save the expense limit in this browser.");
    }
  }

  return (
    <section className={`rounded-2xl border p-5 shadow-sm ${styles.card}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">TOTAL EXPENSES</p>
          <p className={`mt-3 text-2xl font-bold ${styles.text}`}>Rs. {total.toLocaleString("en-IN")}</p>
          <p className="mt-1 text-xs text-slate-500">{periodLabel}</p>
        </div>
        <button
          type="button"
          onClick={openSettings}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Settings
        </button>
      </div>

      <p className={`mt-3 text-sm font-semibold ${styles.text}`}>
        {limit
          ? `${budgetPeriods[activePeriod]} spend Rs. ${periodTotal.toLocaleString("en-IN")} · ${Math.round(percentage)}% of Rs. ${numericLimit.toLocaleString("en-IN")} ${activePeriod} limit · ${styles.message}`
          : Object.values(limits).some(Boolean)
            ? `No ${budgetPeriods[activePeriod].toLowerCase()} limit set`
            : styles.message}
      </p>
      {limit && (
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-white/80"
          role="progressbar"
          aria-label={`${budgetPeriods[activePeriod]} expense limit used`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(percentage, 100)}
        >
          <div className={`h-full rounded-full ${styles.bar}`} style={{ width: `${Math.min(percentage, 100)}%` }} />
        </div>
      )}

      {isEditing && (
        <form onSubmit={saveLimit} className="mt-4 border-t border-slate-200 pt-4">
          <label htmlFor="expense-limit-period" className="block text-sm font-semibold text-slate-700">Limit period</label>
          <select
            id="expense-limit-period"
            value={draftPeriod}
            onChange={(event) => {
              setDraftPeriod(event.target.value);
              setDraft(limits[event.target.value]);
            }}
            className="mt-1 mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            {Object.entries(budgetPeriods).map(([value, label]) => (
              <option key={value} value={value}>{label} limit</option>
            ))}
          </select>
          <label htmlFor="expense-limit" className="block text-sm font-semibold text-slate-700">Expense limit (Rs.)</label>
          <input
            id="expense-limit"
            type="number"
            min="1"
            step="1"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
            placeholder="e.g. 20000"
          />
          {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
          <div className="mt-3 flex gap-2">
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save limit</button>
            <button type="button" onClick={() => setIsEditing(false)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}

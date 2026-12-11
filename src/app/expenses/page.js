"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { CategoryPieChart, SpendingLineChart, chartColors } from "@/components/ExpenseCharts";
import ExpenseBudgetCard from "@/components/ExpenseBudgetCard";
import ExpenseTable from "@/components/ExpenseTable";

const categories = ["Food", "Travel", "Shopping", "Bills", "Health", "Other"];
const timeframes = ["day", "week", "month", "year"];

function getDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getWeekStart(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

function getBucketKey(value, timeframe) {
  const date = new Date(value);
  if (timeframe === "day") return getDateKey(date);
  if (timeframe === "week") return getDateKey(getWeekStart(date));
  if (timeframe === "month") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  return String(date.getFullYear());
}

function getChartBuckets(timeframe) {
  const currentDate = new Date();
  let dates;

  if (timeframe === "day") {
    dates = Array.from({ length: 7 }, (_, index) =>
      new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 6 + index)
    );
  } else if (timeframe === "week") {
    const currentWeek = getWeekStart(currentDate);
    dates = Array.from({ length: 8 }, (_, index) =>
      new Date(currentWeek.getFullYear(), currentWeek.getMonth(), currentWeek.getDate() - 7 * (7 - index))
    );
  } else if (timeframe === "month") {
    dates = Array.from({ length: 12 }, (_, index) =>
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 11 + index, 1)
    );
  } else {
    dates = Array.from({ length: 5 }, (_, index) =>
      new Date(currentDate.getFullYear() - 4 + index, 0, 1)
    );
  }

  return dates.map((date) => {
    let label;
    if (timeframe === "day") {
      label = date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
    } else if (timeframe === "week") {
      label = date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    } else if (timeframe === "month") {
      label = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    } else {
      label = String(date.getFullYear());
    }

    return {
      key: getBucketKey(date, timeframe),
      label,
    };
  });
}

function getCurrentPeriodData(expenses, currentDate) {
  const currentDateKey = getDateKey(currentDate);
  const currentWeekKey = getDateKey(getWeekStart(currentDate));
  const currentMonthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const currentYearKey = String(currentDate.getFullYear());
  const expensesByTimeframe = { day: [], week: [], month: [], year: [] };
  const budgetTotals = { daily: 0, weekly: 0, monthly: 0, yearly: 0 };

  expenses.forEach((expense) => {
    const date = new Date(expense.date);
    const amount = Number(expense.amount);
    if (getDateKey(date) === currentDateKey) {
      expensesByTimeframe.day.push(expense);
      budgetTotals.daily += amount;
    }
    if (getDateKey(getWeekStart(date)) === currentWeekKey) {
      expensesByTimeframe.week.push(expense);
      budgetTotals.weekly += amount;
    }
    if (`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}` === currentMonthKey) {
      expensesByTimeframe.month.push(expense);
      budgetTotals.monthly += amount;
    }
    if (String(date.getFullYear()) === currentYearKey) {
      expensesByTimeframe.year.push(expense);
      budgetTotals.yearly += amount;
    }
  });

  return { expensesByTimeframe, budgetTotals };
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [currentExpensesByTimeframe, setCurrentExpensesByTimeframe] = useState({
    day: [],
    week: [],
    month: [],
    year: [],
  });
  const [budgetTotals, setBudgetTotals] = useState({ daily: 0, weekly: 0, monthly: 0, yearly: 0 });
  const [timeframe, setTimeframe] = useState("month");
  const [chartBuckets, setChartBuckets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/expenses", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load expenses");
        const currentPeriodData = getCurrentPeriodData(data, new Date());
        setChartBuckets(getChartBuckets("month"));
        setCurrentExpensesByTimeframe(currentPeriodData.expensesByTimeframe);
        setBudgetTotals(currentPeriodData.budgetTotals);
        setExpenses(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const periodExpenses = currentExpensesByTimeframe[timeframe];
  const total = periodExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const chartAmounts = chartBuckets.map(({ key }) =>
    expenses.reduce((sum, expense) => (
      getBucketKey(expense.date, timeframe) === key ? sum + Number(expense.amount) : sum
    ), 0)
  );
  const timeframeLabels = {
    day: "Daily spending",
    week: "Weekly spending",
    month: "Monthly spending",
    year: "Yearly spending",
  };
  const timeframeRanges = {
    day: "Last 7 days",
    week: "Last 8 weeks",
    month: "Last 12 months",
    year: "Last 5 years",
  };
  const currentPeriodLabels = {
    day: "Today",
    week: "This week",
    month: "This month",
    year: "This year",
  };

  const categoryTotals = categories.map((item) => ({
    name: item,
    total: periodExpenses
      .filter((expense) => expense.category === item)
      .reduce((sum, expense) => sum + Number(expense.amount), 0),
  })).sort((a, b) => b.total - a.total);

  function changeTimeframe(value) {
    setTimeframe(value);
    setChartBuckets(getChartBuckets(value));
  }

  return (
    <main className="min-h-screen md:pl-64">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500">Expense overview</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">Dashboard</h1>
          </div>
          <Link href="/expenses/new" className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700">+ Add Expense</Link>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <ExpenseBudgetCard
            total={total}
            periodLabel={currentPeriodLabels[timeframe]}
            budgetTotals={budgetTotals}
            timeframe={timeframe}
            onPeriodChange={changeTimeframe}
          />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">TRANSACTIONS IN PERIOD</p>
            <p className="mt-3 text-2xl font-bold text-slate-800">{periodExpenses.length}</p>
          </div>
        </div>

        <div className="mb-6 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-700">{timeframeLabels[timeframe]}</h2>
              <div className="flex rounded-lg bg-slate-100 p-1" aria-label="Chart time period">
                {timeframes.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={loading}
                    onClick={() => changeTimeframe(item)}
                    aria-pressed={timeframe === item}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold capitalize ${
                      timeframe === item ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    } ${loading ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <p className="mb-4 mt-1 text-sm text-slate-500">{timeframeRanges[timeframe]}</p>
            <div className="h-56">
              <SpendingLineChart labels={chartBuckets.map((bucket) => bucket.label)} amounts={chartAmounts} />
            </div>
          </div>
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-700">Spending by category</h2>
            {periodExpenses.length === 0 ? (
              <div className="grid h-56 place-items-center text-sm text-slate-500">Add expenses to see your breakdown.</div>
            ) : (
              <>
                <div className="mx-auto mt-3 h-44 max-w-56">
                  <CategoryPieChart categories={categoryTotals} />
                </div>
                <div className="mt-4 space-y-2">
                  {categoryTotals.filter((item) => item.total > 0).map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-600">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[item.name] }} />
                        {item.name}
                      </span>
                      <span className="font-semibold text-slate-700">Rs. {item.total.toLocaleString("en-IN")}</span>
          </div>
                  ))}
                </div>
              </>
            )}
            </div>
        </div>

        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Recent transactions</h2>
              <p className="mt-1 text-sm text-slate-500">Showing the latest 5 expenses</p>
            </div>
            <Link href="/transactions" className="text-sm font-semibold text-blue-700 hover:underline">View all transactions →</Link>
          </div>
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
          ) : loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading...</div>
          ) : expenses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-semibold text-slate-700">No expenses found</p>
              <Link href="/expenses/new" className="mt-2 inline-block text-sm font-semibold text-emerald-700">Add your first expense</Link>
            </div>
          ) : (
            <ExpenseTable expenses={expenses.slice(0, 5)} />
          )}
        </section>
      </div>
    </main>
  );
}
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function HomePage() {
  return (
    <main className="min-h-screen md:pl-64">
      <Navbar />
      <section className="mx-auto max-w-6xl px-4 py-16 text-center md:py-24">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-600">Simple personal finance</p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold text-slate-900 md:text-6xl">Know where every rupee goes.</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">Add expenses, view spending totals, and manage each entry from one clean dashboard.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/expenses" className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">View Expenses</Link>
          <Link href="/expenses/new" className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Add Expense</Link>
        </div>
      </section>
    </main>
  );
}
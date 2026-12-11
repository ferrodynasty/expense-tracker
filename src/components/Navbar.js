"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-7 md:flex">
        <Link href="/" className="mb-10 flex items-center gap-2 text-xl font-bold text-slate-800">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-lg text-white">₹</span>
          Expense Tracker
        </Link>
        <nav className="space-y-2">
          <Link href="/expenses" className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold ${pathname === "/expenses" ? "border-l-4 border-blue-600 bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}>
            <span>▦</span> Dashboard
          </Link>
          <Link href="/transactions" className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold ${pathname === "/transactions" ? "border-l-4 border-blue-600 bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}>
            <span>⇄</span> Transactions
          </Link>
          <Link href="/expenses/new" className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold ${pathname === "/expenses/new" ? "border-l-4 border-blue-600 bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}>
            <span>＋</span> New expense
          </Link>
        </nav>
      </aside>
      <nav className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <Link href="/" className="font-bold text-slate-800">Expense Tracker</Link>
        <div className="flex items-center gap-3">
          <Link href="/transactions" className="text-sm font-semibold text-slate-600">Transactions</Link>
          <Link href="/expenses/new" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">+ Add</Link>
        </div>
      </nav>
    </>
  );
}

import Link from "next/link";

export default function ExpenseTable({ expenses, onDelete }) {
  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[620px] text-left">
        <thead className="border-b border-slate-200 bg-slate-50 text-sm text-slate-600">
          <tr>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense._id} className={`border-b border-slate-100 last:border-0 ${Number(expense.amount) >= 5000 ? "bg-red-50" : ""}`}>
              <td className="px-4 py-3">
                <Link href={`/expenses/${expense._id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{expense.title}</Link>
              </td>
              <td className="px-4 py-3 font-bold">Rs. {Number(expense.amount).toLocaleString("en-IN")}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{expense.category}</span>
              </td>
              <td className="px-4 py-3 text-sm text-slate-600">{formatDate(expense.date)}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/expenses/${expense._id}/edit`} className="mr-3 text-sm font-semibold text-blue-700 hover:underline">Edit</Link>
                {onDelete && <button onClick={() => onDelete(expense._id)} className="text-sm font-semibold text-red-700 hover:underline">Delete</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

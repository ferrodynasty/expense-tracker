import Navbar from "@/components/Navbar";
import EditExpense from "@/components/EditExpense";

export const instant = false;

export default async function EditExpensePage({ params }) {
  const { id } = await params;
  return (
    <main className="min-h-screen md:pl-64">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">Edit Expense</h1>
        <EditExpense id={id} />
      </div>
    </main>
  );
}
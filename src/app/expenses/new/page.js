import Navbar from "@/components/Navbar";
import ExpenseForm from "@/components/ExpenseForm";

export default function NewExpensePage() {
  return (
    <main className="min-h-screen md:pl-64">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">Add New Expense</h1>
        <ExpenseForm />
      </div>
    </main>
  );
}
import Navbar from "@/components/Navbar";
import ExpenseDetails from "@/components/ExpenseDetails";

export const instant = false;

export default async function ExpenseDetailsPage({ params }) {
  const { id } = await params;
  return (
    <main className="min-h-screen md:pl-64">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <ExpenseDetails id={id} />
      </div>
    </main>
  );
}
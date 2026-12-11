import mongoose from "mongoose";

const ExpenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    amount: { type: Number, required: [true, "Amount is required"], min: [1, "Amount must be at least 1"] },
    category: {
      type: String,
      enum: ["Food", "Travel", "Shopping", "Bills", "Health", "Other"],
      required: [true, "Category is required"],
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Card"],
      default: "Cash",
      required: true,
    },
    date: { type: Date, required: [true, "Date is required"] },
    note: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export default mongoose.models.Expense || mongoose.model("Expense", ExpenseSchema);
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Expense from "@/models/Expense";

function isDatabaseConnectionError(error) {
  return ["MongooseServerSelectionError", "MongoServerSelectionError", "MongoNetworkError", "MongoNetworkTimeoutError"]
    .includes(error.name);
}

function databaseUnavailableResponse() {
  return NextResponse.json(
    { error: "Cannot reach MongoDB. Check the Atlas cluster and Network Access IP allowlist." },
    { status: 503 }
  );
}

export async function GET() {
  try {
    await connectDB();
    const expenses = await Expense.find().sort({ date: -1, createdAt: -1 });
    return NextResponse.json(expenses);
  } catch (error) {
    console.error("Expense list request failed:", error);
    if (isDatabaseConnectionError(error)) return databaseUnavailableResponse();
    return NextResponse.json({ error: "Could not load expenses." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
  } catch (error) {
    console.error("Expense database connection failed:", error);
    return NextResponse.json(
      { error: "Database connection failed. Check MONGODB_URI and MongoDB Atlas network access." },
      { status: 503 }
    );
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  try {
    const expense = await Expense.create(data);
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      console.error("Expense database connection failed:", error);
      return databaseUnavailableResponse();
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("Expense creation failed:", error);
    return NextResponse.json(
      { error: "Could not save expense. Check the server logs for details." },
      { status: 500 }
    );
  }
}
# Expense Tracker

A simple full-stack expense tracker built with Next.js, Tailwind CSS, and MongoDB.

## Group Members

- B Dhanush Gounder

## Features

- Create, view, edit and delete expenses
- MongoDB storage using Mongoose
- Required-field and numeric validation
- Loading states and clear API error messages
- Delete confirmation dialog
- Category and date-range filtering, with transaction sorting
- Dashboard totals and charts by day, week, month or year
- Browser-saved daily, weekly, monthly or yearly expense limits
- Responsive Tailwind CSS interface

## Screenshots

The screenshots below use sample data.

### Home

![Home page](./screenshots/home.png)

### Dashboard

![Dashboard page](./screenshots/dashboard.png)

### Transactions

![Transactions page](./screenshots/transactions.png)

### Add Expense

![Add expense page](./screenshots/new-expense.png)

### Expense Details

![Expense details page](./screenshots/expense-details.png)

### Edit Expense

![Edit expense page](./screenshots/edit-expense.png)

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and replace the placeholder with your MongoDB connection string. Keep `.env.local` private; it is ignored by Git.

3. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

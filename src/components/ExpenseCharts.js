"use client";

import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
);

const categoryColors = {
  Food: "#2878ff",
  Travel: "#ff647c",
  Shopping: "#22c98b",
  Bills: "#f7b84b",
  Health: "#8b72f8",
  Other: "#a4afbd",
};

function formatRupees(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-IN")}`;
}

export function SpendingLineChart({ labels, amounts }) {
  const data = {
    labels,
    datasets: [
      {
        label: "Expenses",
        data: amounts,
        borderColor: categoryColors.Food,
        backgroundColor: "rgba(40, 120, 255, 0.12)",
        pointBackgroundColor: "#ffffff",
        pointBorderColor: categoryColors.Food,
        pointBorderWidth: 2,
        pointRadius: 4,
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => formatRupees(context.parsed.y),
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#94a3b8" },
      },
      y: {
        beginAtZero: true,
        grid: { color: "#eef2f7" },
        ticks: {
          color: "#94a3b8",
          callback: (value) => `Rs. ${Number(value).toLocaleString("en-IN")}`,
        },
      },
    },
  };

  return <Line data={data} options={options} aria-label="Expense trend line chart" />;
}

export function CategoryPieChart({ categories }) {
  const data = {
    labels: categories.map((item) => item.name),
    datasets: [
      {
        data: categories.map((item) => item.total),
        backgroundColor: categories.map((item) => categoryColors[item.name]),
        borderColor: "#ffffff",
        borderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${formatRupees(context.parsed)}`,
        },
      },
    },
  };

  return <Pie data={data} options={options} aria-label="Expenses by category pie chart" />;
}

export { categoryColors as chartColors };

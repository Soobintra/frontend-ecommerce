import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const labels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function DashboardCharts() {
  const lineData = {
    labels,
    datasets: [
      {
        label: "Yearly Stats",
        data: [600, 800, 750, 920, 950, 880, 900, 770, 910, 890, 1000, 1100],
        borderColor: "#2563eb",
        backgroundColor: "#2563eb",
        tension: 0.4,
      },
    ],
  };

  const barData = {
    labels,
    datasets: [
      {
        label: "Sales/Revenue",
        data: [600, 1000, 700, 650, 800, 750, 780, 720, 880, 1200, 900, 880],
        backgroundColor: "#2563eb",
      },
    ],
  };

  const optionsLine = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      y: { beginAtZero: false },
      x: { grid: { display: false } },
    },
  };

  const optionsBar = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      y: { beginAtZero: true },
      x: { grid: { display: false } },
    },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
      <div className="bg-white p-4 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Yearly Stats</h2>
          <span className="px-3 py-1 border rounded text-sm">Yearly</span>
        </div>
        <div className="text-2xl font-bold mb-4">$245,479</div>
        <Line options={optionsLine} data={lineData} />
      </div>

      <div className="bg-white p-4 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Sales/Revenue</h2>
          <span className="px-3 py-1 border rounded text-sm">Yearly</span>
        </div>
        <Bar options={optionsBar} data={barData} />
      </div>
    </div>
  );
}

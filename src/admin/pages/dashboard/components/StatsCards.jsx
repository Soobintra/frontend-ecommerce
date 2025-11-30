import React from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  DollarSign,
  CreditCard,
  User,
} from "lucide-react";

// Helper formatters
const formatNumber = (n) => new Intl.NumberFormat().format(n);
const formatCurrency = (n) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const StatCard = ({
  title,
  value,
  delta,
  isCurrency,
  subtext,
  icon: Icon,
  iconBg,
  iconColor,
}) => {
  const positive = delta >= 0;
  const Arrow = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="     border border-slate-200 bg-white/90 p-5 shadow-lg backdrop-blur-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between ">
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isCurrency ? formatCurrency(value) : formatNumber(value)}
          </div>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center      ${iconBg}`}
        >
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Arrow
          className={`h-4 w-4 ${
            positive ? "text-emerald-600" : "text-rose-600"
          }`}
        />
        <span
          className={`text-sm font-medium ${
            positive ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {positive ? "+" : ""}
          {delta.toFixed(2)}%
        </span>
      </div>

      {subtext && <p className="mt-1 text-sm text-slate-400">{subtext}</p>}
    </div>
  );
};

const data = [
  {
    title: "New Orders",
    value: 34567,
    delta: 2.0,
    isCurrency: false,
    subtext: "(30 days)",
    icon: ShoppingCart,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
  },
  {
    title: "Total Income",
    value: 74567,
    delta: 5.45,
    isCurrency: true,
    subtext: "Increased",
    icon: DollarSign,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
  {
    title: "Total Expense",
    value: 24567,
    delta: -2.0,
    isCurrency: true,
    subtext: "Expense",
    icon: CreditCard,
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
  },
  {
    title: "New User",
    value: 34567,
    delta: -25.0,
    isCurrency: false,
    subtext: "Earning",
    icon: User,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
  },
];

export default function CafeStatsCards() {
  return (
    <div className="mb-5 w-full    dark:bg-slate-950">
      <div className="mx-auto max-w-7xl ">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 ">
          {data.map((item) => (
            <StatCard key={item.title} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
}

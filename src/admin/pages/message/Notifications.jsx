import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, MoreHorizontal } from "lucide-react";
import Breadcrumbs from "../../../components/Breadcrumbs";
const seed = [
  {
    id: 1,
    title: "Wrapped Bitcoin is now listed on Unity Exchange",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "25 min ago",
    color: "bg-yellow-400",
    initial: "W",
    read: false,
  },
  {
    id: 2,
    title: "Vivamus tortor, odio viverra malesuada sapien dui.",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "30 min ago",
    color: "bg-sky-500",
    initial: "V",
    read: false,
  },
  {
    id: 3,
    title: "Srapped Citcoin is now listed on Unity Exchange",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "35 min ago",
    color: "bg-green-600",
    initial: "S",
    read: false,
  },
  {
    id: 4,
    title: "Trapped Eitcoin is now listed on Unity Exchange",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "25 min ago",
    color: "bg-indigo-400",
    initial: "T",
    read: true,
  },
  {
    id: 5,
    title: "Urapped Bitcoin is now listed on Unity Exchange",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "25 min ago",
    color: "bg-lime-400",
    initial: "U",
    read: true,
  },
  {
    id: 6,
    title: "Lindy Uikit on trending",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "25 min ago",
    color: "bg-amber-400",
    initial: "L",
    read: false,
  },
  {
    id: 7,
    title: "Classify is on sell",
    excerpt:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tortor, odio viverra malesuada sapien dui. Penatibus id amet lectus facilisi tincidunt at non.",
    time: "25 min ago",
    color: "bg-red-600",
    initial: "C",
    read: false,
  },
];

export default function Notifications() {
  const [items, setItems] = useState(seed);

  const remove = (id) => setItems((s) => s.filter((i) => i.id !== id));
  const toggle = (id) =>
    setItems((s) => s.map((i) => (i.id === id ? { ...i, read: !i.read } : i)));

  return (
    <div className="p-6 md:p-8">
      <Breadcrumbs />
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Notifications
          </h1>
         
        </div>
      </div>

      {/* List card */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <ul className="divide-y divide-gray-200">
          {items.map((n) => (
            <li key={n.id} className="px-4 sm:px-6 py-5">
              <div className="flex items-start gap-4">
                {/* checkbox */}
                <label className="mt-2">
                  <input
                    type="checkbox"
                    checked={n.read}
                    onChange={() => toggle(n.id)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>

                {/* avatar + content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-4">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center text-white font-semibold ${n.color}`}
                    >
                      {n.initial}
                    </div>

                    <div className="flex-1">
                      <h3 className="text-gray-900 font-medium leading-6">
                        {n.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-1">{n.excerpt}</p>
                      <p className="text-gray-400 text-xs mt-2">{n.time}</p>
                    </div>

                    {/* actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => remove(n.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                        aria-label="Delete notification"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                      <button
                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-md"
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 px-2 sm:px-0 mt-6 text-xs text-gray-500">
        <p>Designed and Developed by PlainAdmin</p>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-gray-700">
            Term & Conditions
          </a>
          <a href="#" className="hover:text-gray-700">
            Privacy & Policy
          </a>
        </div>
      </div>
    </div>
  );
}

// src/pages/profile/ProfileContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "cafe.profile.v1";
const Ctx = createContext(null);

const DEFAULT = {
  id: "USR-0001",
  role: "Admin", // or "Staff"
  name: "Alex Barista",
  email: "alex@yourcafe.com",
  phone: "+855 12 345 678",
  avatar: "https://i.pravatar.cc/160?img=5",
  bio: "Head barista and shift lead.",
  twoFA: false,
  backupCodes: [],
  // sessions
  sessions: [
    {
      id: "SESS-1",
      device: "MacBook Pro",
      ip: "10.0.0.5",
      ua: "Chrome",
      lastActive: "2025-08-15 09:24",
    },
    {
      id: "SESS-2",
      device: "iPhone 14",
      ip: "10.0.0.6",
      ua: "Safari",
      lastActive: "2025-08-16 08:10",
    },
  ],
  // notifications
  notify: {
    email: true,
    sms: false,
    push: true,
    topics: {
      orders: true,
      lowStock: true,
      promotions: false,
      reports: true,
    },
  },
  // api keys
  keys: [
    {
      id: "KEY-1",
      label: "Reporting Bot",
      lastUsed: "2025-08-14",
      created: "2025-07-30",
      masked: "sk_live_****8F2B",
    },
  ],
  // connected
  connected: {
    google: false,
    apple: false,
  },
  // activity
  activity: [
    {
      id: "ACT-1",
      ts: "2025-08-16 10:21",
      type: "login",
      detail: "Logged in from Chrome (Mac)",
    },
    {
      id: "ACT-2",
      ts: "2025-08-15 16:44",
      type: "order_refund",
      detail: "Refunded SO-2025-002",
    },
    {
      id: "ACT-3",
      ts: "2025-08-15 09:29",
      type: "stock_adjust",
      detail: "Adjusted stock for P-1003 (-3)",
    },
  ],
};

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(profile));
  }, [profile]);

  const update = (patch) => setProfile((p) => ({ ...p, ...patch }));
  const setField = (k, v) => setProfile((p) => ({ ...p, [k]: v }));

  // CRUD helpers scoped to arrays
  const updateArray = (key, nextArr) =>
    setProfile((p) => ({ ...p, [key]: nextArr }));

  return (
    <Ctx.Provider value={{ profile, update, setField, updateArray }}>
      {children}
    </Ctx.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}

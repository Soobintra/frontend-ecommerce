// src/pages/settings/SettingsContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "cafe.settings.v1";
const SettingsCtx = createContext(null);

const DEFAULTS = {
  general: {
    name: "Your Cafe",
    email: "hello@yourcafe.com",
    phone: "",
    address: "",
    logo: "",
  },
  localization: {
    currency: "USD",
    locale: "en-US",
    timezone: "Asia/Phnom_Penh",
    numberFormat: "1,234.56",
  },
  taxes: {
    enabled: true,
    inclusive: false,
    rate: 10, // %
  },
  service: {
    enabled: false,
    percent: 0,
    autoApply: false,
  },
  payments: {
    methods: [
      { key: "cash", label: "Cash", enabled: true },
      { key: "card", label: "Card", enabled: true },
      { key: "bank", label: "Bank", enabled: false },
    ],
  },
  printers: {
    default: "",
    list: [],
  },
  receipts: {
    showLogo: true,
    header: "Thanks for visiting!",
    footer: "Follow us @yourcafe",
    showQR: false,
  },
  hours: {
    // 0=Sun, 1=Mon ...
    days: [
      { d: 1, open: "08:00", close: "18:00", closed: false },
      { d: 2, open: "08:00", close: "18:00", closed: false },
      { d: 3, open: "08:00", close: "18:00", closed: false },
      { d: 4, open: "08:00", close: "18:00", closed: false },
      { d: 5, open: "08:00", close: "18:00", closed: false },
      { d: 6, open: "09:00", close: "15:00", closed: false },
      { d: 0, open: "00:00", close: "00:00", closed: true },
    ],
  },
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);

  // load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSettings(JSON.parse(raw));
    } catch {}
  }, []);

  // persist
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }, [settings]);

  // scoped setters
  const setSection = (section, next) =>
    setSettings((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...next },
    }));

  const api = { settings, setSettings, setSection };
  return <SettingsCtx.Provider value={api}>{children}</SettingsCtx.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsCtx);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

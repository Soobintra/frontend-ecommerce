// ToastProvider.jsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const ToastCtx = createContext(null);

let _id = 0;
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (msg, opts = {}) => {
      const id = ++_id;
      const toast = {
        id,
        message: msg,
        type: opts.type || "success", // success | info | warning | error
        duration: opts.duration ?? 3000,
      };
      setToasts((t) => [...t, toast]);
      // auto-dismiss
      setTimeout(() => remove(id), toast.duration);
      return id;
    },
    [remove]
  );

  const value = useMemo(
    () => ({
      push,
      success: (m, o) => push(m, { ...o, type: "success" }),
      info: (m, o) => push(m, { ...o, type: "info" }),
      warning: (m, o) => push(m, { ...o, type: "warning" }),
      error: (m, o) => push(m, { ...o, type: "error" }),
      remove,
    }),
    [push, remove]
  );
  // inside ToastProvider.jsx
  const pushConfirm = (msg, onConfirm) => {
    const id = ++_id;
    const toast = {
      id,
      message: msg,
      type: "warning",
      action: {
        label: "Confirm",
        onClick: () => {
          onConfirm();
          remove(id);
        },
      },
    };
    setToasts((t) => [...t, toast]);
    return id;
  };

  return (
    <ToastCtx.Provider value={value}>
      {children}
      {/* Toast container */}
      <div className="fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={
              "rounded-lg border px-4 py-3 shadow-md text-sm flex items-start gap-3 " +
              (t.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : t.type === "info"
                ? "bg-blue-50 border-blue-200 text-blue-800"
                : t.type === "warning"
                ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                : "bg-red-50 border-red-200 text-red-800")
            }
            role="status"
            aria-live="polite"
          >
            <span className="mt-0.5">
              {t.type === "success"
                ? ""
                : t.type === "info"
                ? ""
                : t.type === "warning"
                ? ""
                : ""}
            </span>
            <div className="flex-1">{t.message}</div>
            <button
              onClick={() => remove(t.id)}
              className="rounded p-1 hover:bg-black/5"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}

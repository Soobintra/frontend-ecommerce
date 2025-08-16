// Promotions.jsx
import { useMemo, useState } from "react";
import { useToast } from "../../components/ToastProvider";
import CreatePromo from "./CreatePromo";
import UpdatePromo from "./UpdatePromo";
import Breadcrumbs from "../../components/Breadcrumbs";
export default function Promotions() {
  const toast = useToast();

  const [promos, setPromos] = useState([
    {
      id: 1,
      title: "Buy 1 Get 1 Free",
      product: "Espresso",
      discount: 50,
      validUntil: "2025-08-31",
    },
    {
      id: 2,
      title: "Morning Special",
      product: "Cappuccino",
      discount: 30,
      validUntil: "2025-09-15",
    },
    {
      id: 3,
      title: "Sweet Combo",
      product: "Latte + Croissant",
      discount: 25,
      validUntil: "2025-09-30",
    },
  ]);

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selected, setSelected] = useState(null);
  const [confirmPromo, setConfirmPromo] = useState(null);
  const askDelete = (promo) => setConfirmPromo(promo);
  const nextId = useMemo(
    () => (promos.length ? Math.max(...promos.map((p) => p.id)) + 1 : 1),
    [promos]
  );

  const onCreate = (newPromoWithoutId) => {
    const created = { id: nextId, ...newPromoWithoutId };
    setPromos((prev) => [...prev, created]);
    toast.success(`Created promo: “${created.title}”`);
  };

  const onUpdate = (updated) => {
    setPromos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    toast.success(`Updated promo: “${updated.title}”`);
  };

  const removePromo = (id) => {
    const toRemove = promos.find((p) => p.id === id);
    if (!toRemove) return;

    if (
      window.confirm(
        `Are you sure you want to delete promo: “${toRemove.title}”?`
      )
    ) {
      setPromos((prev) => prev.filter((p) => p.id !== id));
      toast.success(`Deleted promo: “${toRemove.title}”`);
    }
  };
  const confirmDelete = () => {
    setPromos((prev) => prev.filter((p) => p.id !== confirmPromo.id));
    toast.success(`Deleted promo: “${confirmPromo.title}”`);
    setConfirmPromo(null);
  };
  return (
    <div className="rounded-2xl border bg-white p-6">
      <Breadcrumbs />
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Promotions</h2>
        <button
          onClick={() => setOpenCreate(true)}
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
        >
          + Add Promotion
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border text-left text-sm">
          <thead className="text-white bg-[#3e07d5]">
            <tr className="border">
              <th className=" px-4 py-3">ID</th>
              <th className=" px-4 py-3">Promotion</th>
              <th className=" px-4 py-3">Product</th>
              <th className=" px-4 py-3">Discount</th>
              <th className=" px-4 py-3">Valid Until</th>
              <th className=" px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 border">
                <td className=" px-4 py-2">{p.id}</td>
                <td className=" px-4 py-2 font-medium">{p.title}</td>
                <td className=" px-4 py-2">{p.product}</td>
                <td className=" px-4 py-2">
                  <span className="font-semibold text-green-600">
                    {p.discount}%
                  </span>
                </td>
                <td className=" px-4 py-2">{p.validUntil}</td>
                <td className=" px-4 py-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelected(p);
                        setOpenEdit(true);
                      }}
                      className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => removePromo(p.id)}
                      className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {promos.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="border px-4 py-6 text-center text-gray-500"
                >
                  No promotions available
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {confirmPromo && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40">
            <div className="rounded bg-white p-6">
              <p>Are you sure you want to delete “{confirmPromo.title}”?</p>
              <div className="mt-4 flex gap-2 justify-end">
                <button
                  onClick={() => setConfirmPromo(null)}
                  className="px-3 py-1 rounded border"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-3 py-1 rounded bg-red-600 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreatePromo
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onCreate={onCreate}
      />
      <UpdatePromo
        open={openEdit}
        promo={selected}
        onClose={() => setOpenEdit(false)}
        onUpdate={onUpdate}
      />
    </div>
  );
}

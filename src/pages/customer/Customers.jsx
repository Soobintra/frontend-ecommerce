// src/pages/customers/LeadsTable.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Trash2, Plus, Pencil, X } from "lucide-react";
import { Link } from "react-router-dom";
import Pagination from "../../components/Pagination";
import CreateCustomer from "./CreateCustomer";
import UpdateCustomer from "./UpdateCustomer";
// Optional (comment out if you don't use it)
import { useToast } from "../../components/ToastProvider";

const seed = [
  {
    id: 1,
    name: "Courtney Henry",
    email: "yourmail@gmail.com",
    phone: "(303)555 3343523",
    company: "Uldeck digital agency",
    avatar: "https://i.pravatar.cc/80?img=65",
  },
  {
    id: 2,
    name: "John Doe",
    email: "yourmail@gmail.com",
    phone: "(303)555 3343523",
    company: "Graygrids digital agency",
    avatar: "https://i.pravatar.cc/80?img=12",
  },
  {
    id: 3,
    name: "David Smith",
    email: "yourmail@gmail.com",
    phone: "(303)555 3343523",
    company: "Abc agency",
    avatar: "https://i.pravatar.cc/80?img=32",
  },
  {
    id: 4,
    name: "Jenny Wilson",
    email: "yourmail@gmail.com",
    phone: "(303)555 3343523",
    company: "Pixelnest",
    avatar: "https://i.pravatar.cc/80?img=15",
  },
  {
    id: 5,
    name: "Wade Warren",
    email: "yourmail@gmail.com",
    phone: "(303)555 3343523",
    company: "Apex Studio",
    avatar: "https://i.pravatar.cc/80?img=54",
  },
  // add more rows and pagination will just work
];

export default function LeadsTable() {
  // const toast = useToast(); // Optional
  const [items, setItems] = useState(seed);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  // Search / filter
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q)
    );
  }, [items, query]);

  // Keep page in range when filter changes
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, page, pageSize]);

  // Slice for current page
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Create / Update
  function upsert(customer) {
    setItems((prev) => {
      const exists = prev.some((c) => c.id === customer.id);
      if (exists) {
        // toast?.success?.(`Updated customer: “${customer.name}”`);
        return prev.map((c) => (c.id === customer.id ? customer : c));
      }
      // toast?.success?.(`Created customer: “${customer.name}”`);
      return [{ ...customer }, ...prev];
    });
    setCreateOpen(false);
    setEditOpen(false);
    setEditing(null);
  }

  // Delete
  function remove(id) {
    const toRemove = items.find((c) => c.id === id);
    setItems((prev) => prev.filter((c) => c.id !== id));
    setConfirmId(null);
    // if (toRemove) toast?.success?.(`Deleted customer: “${toRemove.name}”`);
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="text-md text-gray-500 mt-2">
        <ol className="flex items-center gap-2">
          <li>
            <Link to="/dashboard" className="hover:text-gray-700 text-blue-600">
              Dashboard
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-600">
            <Link to="/customers" className="hover:text-gray-700">
              Customers
            </Link>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="p-6 pb-0 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Customers</h3>
          <p className="text-md text-gray-500 mt-1">
            Manage your customer leads with search, pagination, and modals.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 text-md hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="px-6 mt-4">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 max-w-md">
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-gray-500">
            <path
              fill="currentColor"
              d="M10 18a8 8 0 1 1 5.293-14.293A8 8 0 0 1 10 18Zm8.707 1.293-3.853-3.853A10 10 0 1 0 20 10a9.96 9.96 0 0 0-2.56 6.56l3.853 3.853-1.586 1.586Z"
            />
          </svg>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1); // reset to page 1 on new search
            }}
            placeholder="Search by name/email/phone/company"
            className="bg-transparent outline-none text-md flex-1"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto mt-4">
        <table className="min-w-full  border">
          <thead className="text-white bg-[#3e07d5]">
            <tr>
              <th className="px-6 pt-6 pb-3 font-medium w-[30%]">Lead</th>
              <th className="px-6 pt-6 pb-3 font-medium">Email</th>
              <th className="px-6 pt-6 pb-3 font-medium">Phone No</th>
              <th className="px-6 pt-6 pb-3 font-medium">Company</th>
              <th className="px-6 pt-6 pb-3 font-medium text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {paged.map((lead) => (
              <tr key={lead.id} className="hover:bg-gray-50/60">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={lead.avatar}
                      alt={lead.name}
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-gray-100"
                    />
                    <span className="text-gray-900">{lead.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{lead.email}</td>
                <td className="px-6 py-4 text-gray-600">{lead.phone}</td>
                <td className="px-6 py-4 text-gray-600">{lead.company}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditing(lead);
                        setEditOpen(true);
                      }}
                      className="p-2 rounded-md border hover:bg-gray-50"
                      title="Edit"
                    >
                      <Pencil className="h-5 w-5" />
                    </button>
                    <button
                      className="p-2 rounded-md text-red-600 hover:bg-red-50 hover:text-red-700 transition border"
                      aria-label={`Delete ${lead.name}`}
                      onClick={() => setConfirmId(lead.id)}
                      title="Delete"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {paged.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-16 text-center text-gray-500"
                >
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan="5" className="py-1" />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        total={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Modals */}
      {createOpen && (
        <Modal title="Add Customer" onClose={() => setCreateOpen(false)}>
          <CreateCustomer
            onCancel={() => setCreateOpen(false)}
            onSave={(data) => {
              const id =
                items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
              upsert({ id, ...data });
            }}
          />
        </Modal>
      )}

      {editOpen && editing && (
        <Modal
          title="Edit Customer"
          onClose={() => (setEditOpen(false), setEditing(null))}
        >
          <UpdateCustomer
            initial={editing}
            onCancel={() => (setEditOpen(false), setEditing(null))}
            onSave={(data) => upsert(data)}
          />
        </Modal>
      )}

      {/* Delete confirm */}
      {confirmId && (
        <Modal title="Delete customer?" onClose={() => setConfirmId(null)}>
          <div className="space-y-4">
            <p className="text-md text-gray-600">
              This will permanently remove the customer. This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-2 rounded-lg border"
                onClick={() => setConfirmId(null)}
              >
                Cancel
              </button>
              <button
                className="px-3 py-2 rounded-lg bg-red-600 text-white"
                onClick={() => remove(confirmId)}
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* Minimal modal used locally */
function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-xl rounded-2xl shadow-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

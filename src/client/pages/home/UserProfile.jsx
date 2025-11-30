import React, { useEffect, useState } from "react";
import {
  getUserProfile,
  updateUserProfile,
  toggleTwoFA,
  regenerateBackupCodes,
} from "../api/userService";
import { getOrders, downloadReceipt } from "../api/orderService";
import { logout } from "../../../admin/pages/api/authService";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function UserProfile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState([]); // ✅ Store fetched orders

  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    userlabel: "",
    gender: "",
    dob: "",
    role: "",
    two_fa_enabled: false,
    backup_codes: [],
  });

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ✅ Load user profile
  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getUserProfile();
        setUser({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          userlabel: data.userlabel || "",
          gender: data.gender || "",
          dob: data.dob || "",
          role: data.role || "",
          two_fa_enabled: data.two_fa_enabled || false,
          backup_codes: data.backup_codes || [],
        });
      } catch (err) {
        Swal.fire("Error", err.message || "Failed to load profile", "error");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  // ✅ Load orders when switching to "orders" tab
  useEffect(() => {
    if (activeTab === "orders") fetchOrders();
  }, [activeTab]);

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to fetch orders", "error");
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleChange = (e) =>
    setUser({ ...user, [e.target.name]: e.target.value });

  // ✅ Handle profile update
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      Swal.fire(
        "Error",
        "New password and confirmation do not match.",
        "error"
      );
      return;
    }

    setUpdating(true);
    try {
      await updateUserProfile({
        ...user,
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      Swal.fire({
        icon: "success",
        title: "Profile Updated",
        text: "Your profile has been updated successfully.",
        timer: 2000,
        showConfirmButton: false,
      });

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      Swal.fire("Error", err.message || "Unable to update profile.", "error");
    } finally {
      setUpdating(false);
    }
  };

  // ✅ Toggle 2FA
  const handleToggle2FA = async () => {
    try {
      const res = await toggleTwoFA();
      setUser((prev) => ({
        ...prev,
        two_fa_enabled: res.user.two_fa_enabled,
        backup_codes: res.user.backup_codes || [],
      }));
      Swal.fire("Success", res.message, "success");
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  // ✅ Regenerate backup codes
  const handleRegenerateCodes = async () => {
    try {
      const res = await regenerateBackupCodes();
      setUser((prev) => ({ ...prev, backup_codes: res.backup_codes || [] }));
      Swal.fire("Success", "Backup codes regenerated successfully.", "success");
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };
  // ✅ Handle password update

  // ✅ Logout
  const handleLogout = async () => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out from your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, log me out",
    });
    if (confirm.isConfirmed) {
      await logout();
      Swal.fire({
        icon: "success",
        title: "Logged Out",
        text: "You have been logged out successfully.",
        timer: 1500,
        showConfirmButton: false,
      });
      navigate("/auth/sign-in");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-80 text-blue-600">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500"></div>
        <p className="ml-3 text-gray-600">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto bg-white shadow-md rounded-xl p-6 mt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-2xl font-bold text-gray-500">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-blue-700">{user.name}</h2>
            <p className="text-gray-500">{user.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b mb-5">
        {["profile", "security", "orders", "settings"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 font-medium text-sm transition-all ${
              activeTab === tab
                ? "text-blue-700 border-b-2 border-blue-700"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            {tab === "profile" && "👤 Profile Info"}
            {tab === "security" && "🔐 Security"}
            {tab === "orders" && "📦 My Orders"}
            {tab === "settings" && "⚙️ Settings"}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === "profile" && (
          <ProfileForm
            user={user}
            handleChange={handleChange}
            handleUpdate={handleUpdate}
            updating={updating}
          />
        )}

        {activeTab === "security" && (
          <SecurityTab
            user={user}
            handleToggle2FA={handleToggle2FA}
            handleRegenerateCodes={handleRegenerateCodes}
            oldPassword={oldPassword}
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            setOldPassword={setOldPassword}
            setNewPassword={setNewPassword}
            setConfirmPassword={setConfirmPassword}
          />
        )}

        {activeTab === "orders" && (
          <OrdersTab orders={orders} ordersLoading={ordersLoading} />
        )}

        {activeTab === "settings" && (
          <div className="text-center py-10 text-gray-600">
            ⚙️ Future settings like notifications and preferences can go here.
          </div>
        )}
      </div>
    </div>
  );
}
function SecurityTab({
  user,
  handleToggle2FA,
  handleRegenerateCodes,
  oldPassword,
  newPassword,
  confirmPassword,
  setOldPassword,
  setNewPassword,
  setConfirmPassword,
  handlePasswordUpdate,
}) {
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // ✅ Password Strength Logic
  const getStrength = () => {
    if (!newPassword) return { label: "", level: 0 };
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;

    const labels = ["Weak", "Medium", "Strong", "Very Strong"];
    return { label: labels[score - 1] || "Weak", level: score };
  };
  const strength = getStrength();

  return (
    <div className="space-y-8">
      <div className="border rounded-lg p-5 shadow-sm bg-white">
        <h3 className="font-semibold text-gray-800 text-lg mb-2">
          Two-Factor Authentication
        </h3>

        <div className="flex items-center justify-between mt-3">
          <span className="text-gray-600">
            Add an extra layer of security to your account.
          </span>

          <button
            onClick={handleToggle2FA}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition
              ${user.two_fa_enabled ? "bg-green-500" : "bg-gray-300"}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                user.two_fa_enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {user.two_fa_enabled && user.backup_codes?.length > 0 && (
          <div className="mt-4 bg-gray-50 border rounded-lg p-4">
            <h4 className="font-semibold text-gray-700 mb-3">
              Backup Codes (Keep Them Safe)
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {user.backup_codes.map((code, i) => (
                <div
                  key={i}
                  className="bg-white shadow-sm text-center border rounded-lg px-3 py-2 font-mono text-gray-700 flex justify-between items-center"
                >
                  {code}
                </div>
              ))}
            </div>

            <button
              onClick={handleRegenerateCodes}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Regenerate Codes
            </button>
          </div>
        )}
      </div>

      <div className="border rounded-lg p-5 shadow-sm bg-white">
        <h3 className="font-semibold text-gray-800 text-lg mb-4">
          Change Password
        </h3>

        <form onSubmit={handlePasswordUpdate} className="space-y-5">
          {/* ✅ Hidden username field (Chrome autofill fix) */}
          <input
            type="email"
            name="email"
            value={user.email}
            autoComplete="username"
            readOnly
            className="hidden"
          />

          {/* ✅ Old Password */}
          <PasswordField
            label="Old Password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            show={showOld}
            setShow={setShowOld}
            autoComplete="current-password"
          />

          {/* ✅ New Password */}
          <PasswordField
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            show={showNew}
            setShow={setShowNew}
            autoComplete="new-password"
          />

          {/* ✅ Password Strength Meter */}
          {newPassword && (
            <div>
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4].map((lvl) => (
                  <div
                    key={lvl}
                    className={`h-2 flex-1 rounded ${
                      strength.level >= lvl
                        ? [
                            "bg-red-500",
                            "bg-yellow-400",
                            "bg-blue-500",
                            "bg-green-500",
                          ][lvl - 1]
                        : "bg-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600">
                Strength:{" "}
                <span className="font-medium text-blue-600">
                  {strength.label}
                </span>
              </p>
            </div>
          )}

          {/* ✅ Confirm Password */}
          <PasswordField
            label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            show={showConfirm}
            setShow={setShowConfirm}
            autoComplete="new-password"
          />

          {/* ✅ Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
function PasswordField({ label, value, onChange, show, setShow }) {
  const getAutocomplete = () => {
    if (label.toLowerCase().includes("old")) return "current-password";
    if (label.toLowerCase().includes("new")) return "new-password";
    if (label.toLowerCase().includes("confirm")) return "new-password";
    return "off";
  };

  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={getAutocomplete()}
          className="w-full border rounded-lg p-2 pr-10 focus:ring-2 focus:ring-blue-400 outline-none"
        />

        {/* Show/Hide Password Toggle */}
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
        >
          {show ? "Hidden" : "Show"}
        </button>
      </div>
    </div>
  );
}

/* --------------------- 🧩 Sub Components --------------------- */

function ProfileForm({ user, handleChange, handleUpdate, updating }) {
  return (
    <form onSubmit={handleUpdate} className="space-y-6">
      {/* ✅ Profile Header */}
      <div className="flex items-center gap-4 pb-4 border-b">
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl font-bold text-blue-700">
          {user.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
          <p className="text-gray-500">{user.email}</p>
        </div>
      </div>

      {/* ✅ Full Name + User Label */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          name="name"
          value={user.name}
          onChange={handleChange}
        />

        <Input
          label="User Label"
          name="userlabel"
          value={user.userlabel || ""}
          onChange={handleChange}
        />
      </div>

      {/* ✅ Email + Phone */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Email"
          type="email"
          name="email"
          value={user.email}
          onChange={handleChange}
        />

        <Input
          label="Phone"
          name="phone"
          value={user.phone || ""}
          onChange={handleChange}
        />
      </div>

      {/* ✅ Address + Role */}
      <div className="grid sm:grid-cols-2 gap-4">
        <TextArea
          label="Address"
          name="address"
          value={user.address || ""}
          onChange={handleChange}
        />

        <Input label="Role" name="role" value={user.role} readOnly />
      </div>

      {/* ✅ Gender + DOB */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Select
          label="Gender"
          name="gender"
          value={user.gender || ""}
          onChange={handleChange}
          options={["male", "female", "other"]}
        />

        <Input
          label="Date of Birth"
          type="date"
          name="dob"
          value={user.dob || ""}
          onChange={handleChange}
        />
      </div>

      {/* ✅ Save Button */}
      <button
        type="submit"
        disabled={updating}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
      >
        {updating ? "Updating..." : "Save Changes"}
      </button>
    </form>
  );
}

function OrdersTab({ orders, ordersLoading }) {
  const handleDownload = async (orderId) => {
    try {
      Swal.fire({
        title: "Generating Receipt...",
        text: "Please wait a moment.",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });
      await downloadReceipt(orderId);
      Swal.close();
      Swal.fire("Success", "Receipt downloaded successfully!", "success");
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to download receipt.", "error");
    }
  };

  if (ordersLoading)
    return <p className="text-gray-600 text-center">Loading your orders...</p>;
  if (!orders.length)
    return (
      <p className="text-gray-500 text-center py-10">
        You haven’t placed any orders yet.
      </p>
    );

  return (
    <div>
      <h3 className="text-xl font-semibold text-blue-700 mb-3">📦 My Orders</h3>
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-gray-100 border-b text-gray-700">
            <tr>
              <th className="px-4 py-2 text-left">Order Code</th>
              <th className="px-4 py-2 text-left">Total ($)</th>
              <th className="px-4 py-2 text-left">Payment</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Ordered At</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-2 text-blue-700 font-medium">
                  {order.order_code}
                </td>
                <td className="px-4 py-2">{order.grand_total}</td>
                <td className="px-4 py-2 capitalize">{order.payment_method}</td>
                <td
                  className={`px-4 py-2 font-semibold ${
                    order.status === "pending"
                      ? "text-yellow-600"
                      : order.status === "confirmed"
                      ? "text-blue-600"
                      : order.status === "delivered"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {order.status}
                </td>
                <td className="px-4 py-2">
                  {new Date(order.ordered_at).toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleDownload(order.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                  >
                    Download Receipt
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Reusable Components */
function Input({ label, ...props }) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      <input
        {...props}
        className={`w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none ${
          props.readOnly ? "bg-gray-100 text-gray-600" : ""
        }`}
      />
    </div>
  );
}

function TextArea({ label, ...props }) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      <textarea
        {...props}
        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none resize-none"
      />
    </div>
  );
}

function Select({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
      >
        <option value="">Select {label}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt.charAt(0).toUpperCase() + opt.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}

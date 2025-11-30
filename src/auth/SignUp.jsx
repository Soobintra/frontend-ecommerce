import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function SignUp() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    gender: "",
    dob: "",
    userlabel: "",
  });

  const [loading, setLoading] = useState(false);

  // ✅ Handle form input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Check if user is under 18
  const isUnder18 = (dob) => {
    if (!dob) return false;
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age < 18;
  };

  // ✅ Handle Registration
  async function handleSubmit(e) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      Swal.fire("Password Mismatch", "Your passwords do not match.", "error");
      return;
    }

    if (isUnder18(form.dob)) {
      Swal.fire(
        "Age Restriction",
        "You must be at least 18 years old to register.",
        "warning"
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      Swal.fire({
        icon: "success",
        title: "Account Created!",
        text: "Welcome to NPIC Café ☕ Your account has been successfully registered.",
        timer: 2500,
        showConfirmButton: false,
      });

      navigate("/auth/sign-in");
    } catch (err) {
      Swal.fire(
        "Registration Failed",
        err.message || "Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 md:p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-md border overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* ✅ Left Illustration for Clothing Shop */}
          <div className="hidden lg:flex items-center justify-center bg-blue-50 p-10 relative">
            <div className="absolute -left-10 -top-10 h-48 w-48 bg-white/50 rounded-full" />
            <div className="absolute -right-16 bottom-10 h-28 w-28 bg-blue-200/50 rounded-full" />
            <div className="relative text-center">
              <p className="text-2xl font-semibold text-blue-600 mb-1">
                Welcome to Khmer23Shop
              </p>
              <p className="text-gray-500 mb-8">
                Create your account and start exploring trendy outfits!
              </p>
              <img
                src="https://cdn-icons-png.flaticon.com/512/892/892458.png"
                alt="Clothing Icon"
                className="w-40 mx-auto opacity-90"
              />
            </div>
          </div>

          {/* ✅ Right Sign Up Form */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              Create Your Account
            </h2>
            <p className="text-gray-500 mb-8">
              Join Khmer23Shop — discover new styles and shop your favorites.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name + Nickname */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nickname / Display Name
                  </label>
                  <input
                    type="text"
                    name="userlabel"
                    value={form.userlabel}
                    onChange={handleChange}
                    placeholder="StyleLover88"
                    className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Email (No OTP) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+855 12 345 678"
                  className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Phnom Penh, Cambodia"
                  className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Gender + DOB */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={form.dob}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Creating Account..." : "Sign Up"}
              </button>
            </form>

            {/* Footer */}
            <p className="text-sm text-gray-600 mt-8 text-center">
              Already have an account?{" "}
              <Link
                to="/auth/sign-in"
                className="text-blue-600 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-6 py-4 border-t text-xs text-gray-500 bg-gray-50">
          <span>
            © {new Date().getFullYear()} Khmer23Shop — All rights reserved
          </span>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-700">
              Terms
            </a>
            <a href="#" className="hover:text-gray-700">
              Privacy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

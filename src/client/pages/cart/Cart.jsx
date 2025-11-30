import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiShoppingCart,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiCreditCard,
  FiDollarSign,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiMail,
  FiUser,
} from "react-icons/fi";
import { getCart, updateCartItem, removeCartItem } from "../api/cartService";
import { placeOrder } from "../api/orderService";
import Swal from "sweetalert2";

export default function Cart() {
  const [cartItems, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deliveryFee, setDeliveryFee] = useState(2.5);

  // 🧍‍♂️ Customer info
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    location: "",
  });

  useEffect(() => {
    async function loadCart() {
      try {
        const data = await getCart();
        const normalized = data.map((item) => ({
          id: item.id,
          product_id: item.product?.id || item.product_id,
          name: item.product?.name || "Unknown Item",
          price: parseFloat(item.product?.price || item.price || 0),
          qty: item.quantity || 1,
          image: item.product?.image || "",
          description: item.product?.description || "",
        }));
        setItems(normalized);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err.message || "Unable to load your cart right now.");
      } finally {
        setLoading(false);
      }
    }
    loadCart();
  }, []);

  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const grandTotal = total + deliveryFee;

  const handleQtyChange = async (id, newQty) => {
    if (newQty < 1) return;
    try {
      await updateCartItem(id, newQty);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, qty: newQty } : item))
      );
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to update quantity.", "error");
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeCartItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      Swal.fire("Removed", "Item removed from your cart.", "success");
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to remove item.", "error");
    }
  };

  const handlePlaceOrder = async () => {
    if (
      !customer.name ||
      !customer.phone ||
      !customer.email ||
      !customer.location
    ) {
      Swal.fire(
        "Missing Info",
        "Please fill in your contact details before placing the order.",
        "warning"
      );
      return;
    }

    Swal.fire({
      title: "Confirm Your Order?",
      text: "Do you want to place this clothing order now?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Place Order",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          // ✅ Step 1: Place the order in backend
          await placeOrder({
            items: cartItems.map((item) => ({
              product_id: item.product_id,
              price: item.price,
              quantity: item.qty,
            })),
            delivery_fee: deliveryFee,
            payment_method: "cash",
            ...customer, // Include contact info in backend if needed
          });

          // ✅ Step 2: Prepare Telegram message
          const message = `
                👗 *New Fashion Order Received!*
                👤 *Customer Info:*
                - Name: ${customer.name}
                - Phone: ${customer.phone}
                - Email: ${customer.email}
                - Location: ${customer.location}

                🛍️ Total Items: ${cartItems.length}
                💰 Total: $${total.toFixed(2)}
                🚚 Delivery Fee: $${deliveryFee.toFixed(2)}
                💵 Grand Total: $${grandTotal.toFixed(2)}
                  Date: ${new Date().toLocaleString()}

                🧾 *Items:*
                ${cartItems
              .map(
                (item, i) =>
                  `${i + 1}. ${item.name} - $${item.price.toFixed(2)} × ${item.qty
                  }`
              )
              .join("\n")}
                `;

          await fetch("http://127.0.0.1:8000/api/client/send-telegram", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
          });
          // await fetch(
          //   "https://api.khmer23shop.store/api/client/send-telegram",
          //   {
          //     method: "POST",
          //     headers: { "Content-Type": "application/json" },
          //     body: JSON.stringify({ message }),
          //   }
          // );

          // ✅ Step 4: Notify user
          Swal.fire({
            icon: "success",
            title: "Order Placed!",
            text: "Your fashion picks are on the way 👗 Telegram notified!",
            timer: 2000,
            showConfirmButton: false,
          });

          setItems([]);
          setCustomer({ name: "", phone: "", email: "", location: "" });
        } catch (err) {
          console.error("Order Error:", err);
          Swal.fire("Error", err.message || "Failed to place order.", "error");
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-5xl px-4">
        <h2 className="text-3xl font-bold mb-6 text-pink-700 flex items-center gap-2">
          <FiPackage className="text-pink-600 text-3xl" />
          Loading Your Fashion Cart...
        </h2>
        <div className="bg-white rounded-2xl shadow-md divide-y">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 animate-pulse border-b">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-600 mb-4">{error}</p>
        <Link
          to="/auth/sign-in"
          className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-16">
        <FiShoppingCart className="mx-auto text-6xl text-pink-400 mb-4" />
        <p className="text-gray-600 mb-6">Your cart is currently empty.</p>
        <Link
          to="/client/shop"
          className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }
  const API_BASE_URL =
    process.env.NODE_ENV === "development"
      ? "http://localhost:8000"
      : "https://api.khmer23shop.store";

  return (
    <div className="container mx-auto max-w-6xl px-4 lg:px-8">
      <h2 className="text-3xl font-bold mb-6 text-pink-700 flex items-center gap-2">
        <FiShoppingCart className="text-pink-600 text-3xl" />
        Your Shopping Cart
      </h2>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* 🧾 Cart Items */}
        <div className="flex-1 bg-white rounded-2xl shadow-md divide-y">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-center justify-between p-4 hover:bg-pink-50 transition-all"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img
                  src={
                    item.image?.startsWith("http")
                      ? item.image
                      : `${API_BASE_URL}${item.image}`
                  }
                  alt={item.name}
                  className="h-24 w-24 object-cover rounded-xl border shadow-sm"
                />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {item.name}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1">
                    {item.description || "Stylish, comfy, and made with love."}
                  </p>
                  <p className="text-pink-700 font-semibold mt-1">
                    ${item.price.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-3 sm:mt-0">
                <div className="flex py-1 items-center border rounded-lg bg-white shadow-sm">
                  <button
                    onClick={() => handleQtyChange(item.id, item.qty - 1)}
                    className="px-3 py-1 text-gray-600 hover:text-pink-600"
                  >
                    <FiMinus className="w-5 h-5" />
                  </button>
                  <span className="px-3 font-medium">{item.qty}</span>
                  <button
                    onClick={() => handleQtyChange(item.id, item.qty + 1)}
                    className="px-3 py-1 text-gray-600 hover:text-pink-600"
                  >
                    <FiPlus className="w-5 h-5" />
                  </button>
                </div>

                <button
                  onClick={() => handleRemove(item.id)}
                  className="flex items-center gap-2 bg-red-500 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-600 transition"
                >
                  <FiTrash2 />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 🧮 Order Summary */}
        <div className="w-full lg:w-1/3 bg-pink-50 p-5 rounded-2xl shadow-md border border-pink-100">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            Order Summary
          </h3>

          <div className="space-y-3 text-gray-700 mb-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold border-t pt-2">
              <span>Grand Total</span>
              <span className="text-pink-700">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* 🧍‍♂️ Customer Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FiUser className="text-pink-600" />
              <input
                type="text"
                placeholder="Your Full Name"
                className="w-full p-2 border rounded-lg"
                value={customer.name}
                onChange={(e) =>
                  setCustomer({ ...customer, name: e.target.value })
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <FiPhone className="text-pink-600" />
              <input
                type="text"
                placeholder="Phone Number"
                className="w-full p-2 border rounded-lg"
                value={customer.phone}
                onChange={(e) =>
                  setCustomer({ ...customer, phone: e.target.value })
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <FiMail className="text-pink-600" />
              <input
                type="email"
                placeholder="Email Address"
                className="w-full p-2 border rounded-lg"
                value={customer.email}
                onChange={(e) =>
                  setCustomer({ ...customer, email: e.target.value })
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <FiMapPin className="text-pink-600" />
              <textarea
                placeholder="Delivery Address"
                className="w-full p-2 border rounded-lg"
                rows={2}
                value={customer.location}
                onChange={(e) =>
                  setCustomer({ ...customer, location: e.target.value })
                }
              ></textarea>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            className="w-full mt-6 bg-pink-600 text-white py-3 rounded-lg font-semibold hover:bg-pink-700 transition"
          >
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
}

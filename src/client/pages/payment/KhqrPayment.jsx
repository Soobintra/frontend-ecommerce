import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function KhqrPayment() {
  const location = useLocation();
  const navigate = useNavigate();

  const [qrString, setQrString] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [md5, setMd5] = useState(null);
  const [status, setStatus] = useState("WAITING");
  const [pollingId, setPollingId] = useState(null);

  const orderData = location.state;

  useEffect(() => {
    if (!orderData) {
      navigate("/cart");
      return;
    }
    generateBakongQR();

    // Cleanup when leaving page
    return () => {
      if (pollingId) clearInterval(pollingId);
    };
  }, [orderData]);

  // 🔹 Generate KHQR from Laravel
  const generateBakongQR = async () => {
    try {
      const res = await fetch(
        "http://localhost:8000/api/client/bakong/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: orderData.grandTotal,
            merchant_name: "Fashion Shop",
            merchant_city: "Phnom Penh",
          }),
        }
      );

      const data = await res.json();

      if (!data.qr_string) {
        Swal.fire("Error", "Failed to create Bakong QR", "error");
        return;
      }

      // ✅ Store QR data
      setQrString(data.qr_string);
      setQrImage(data.qr_image);
      setMd5(data.md5);

      // Start polling for payment status
      startPolling(data.md5);
    } catch (err) {
      Swal.fire("Error", err.message || "Network error", "error");
    }
  };

  // 🔹 Poll Laravel backend for payment confirmation
  const startPolling = (md5Value) => {
    let pollCount = 0;
    const poll = setInterval(async () => {
      pollCount++;
      try {
        const res = await fetch(
          `http://127.0.0.1:8000/api/client/bakong/status/${md5Value}`
        );
        const data = await res.json();

        if (data?.status === "PAID" || data?.status === "SUCCESS") {
          clearInterval(poll);
          setStatus("PAID");

          Swal.fire(
            "✅ Payment Confirmed",
            "Bakong payment successful!",
            "success"
          );

          await confirmOrder();
          return;
        }

        // Timeout after 3 minutes (60 × 3s)
        if (pollCount >= 60) {
          clearInterval(poll);
          setStatus("EXPIRED");
          Swal.fire("⏰ Timeout", "QR expired or unpaid.", "warning");
        }
      } catch (e) {
        console.error("Polling error:", e);
      }
    }, 3000);

    setPollingId(poll);
  };

  // 🔹 Confirm order after successful payment
  const confirmOrder = async () => {
    try {
      // Step 1: Place order in backend
      await fetch("http://127.0.0.1:8000/api/client/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderData.cartItems.map((item) => ({
            product_id: item.product_id,
            price: item.price,
            quantity: item.qty,
          })),
          delivery_fee: orderData.deliveryFee,
          payment_method: "bakong",
          ...orderData.customer,
        }),
      });

      // Step 2: Send Telegram notification
      await fetch("http://127.0.0.1:8000/api/client/send-telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `🏦 Bakong payment received from ${orderData.customer.name}, total $${orderData.grandTotal}`,
        }),
      });

      // Step 3: Show success & redirect
      Swal.fire("✅ Order Complete", "Thank you for shopping!", "success");
      navigate("/client/shop");
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to finalize order", "error");
    }
  };

  // 🔹 Optional: Download QR image
  const handleDownloadQR = () => {
    if (!qrImage) return;
    const link = document.createElement("a");
    link.href = qrImage;
    link.download = "bakong_qr.png";
    link.click();
  };

  return (
    <div className="container mx-auto max-w-md text-center py-16">
      <h2 className="text-3xl font-bold text-pink-700 mb-4">
        🏦 Bakong KHQR Payment
      </h2>

      {qrString ? (
        <>
          {/* QR Code Display */}
          <div className="bg-white p-6 rounded-xl shadow-lg inline-block">
            {qrImage ? (
              <img
                src={qrImage}
                alt="Bakong QR"
                className="mx-auto rounded-lg shadow-md w-60 h-60 object-contain"
              />
            ) : (
              <p className="text-gray-400 text-sm">Generating QR image...</p>
            )}
          </div>

          {/* Info */}
          <p className="mt-4 text-gray-600">
            Scan this QR code with your <strong>Bakong App</strong> to pay
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Current status:{" "}
            <span
              className={`font-semibold ${
                status === "PAID"
                  ? "text-green-600"
                  : status === "EXPIRED"
                  ? "text-red-600"
                  : "text-orange-500"
              }`}
            >
              {status}
            </span>
          </p>

          {/* Download Button */}
          <button
            onClick={handleDownloadQR}
            className="mt-4 bg-gray-100 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition"
          >
            ⬇️ Download QR
          </button>
        </>
      ) : (
        <p className="text-gray-500">Generating your QR code…</p>
      )}

      <button
        onClick={() => navigate("/cart")}
        className="mt-6 bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition"
      >
        ← Back to Cart
      </button>
    </div>
  );
}

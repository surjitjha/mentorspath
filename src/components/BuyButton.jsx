"use client";

import { useState } from "react";
import Script from "next/script";

export default function BuyButton({ productId, label = "Buy" }) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null); // { text, type }

  function showToast(text, type = "ok") {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function handleBuy() {
    // Simple prompt-based capture for MVP — swap for a proper form/modal
    // once you're ready (email is required so we can send the receipt).
    const email = window.prompt("Enter your email (for receipt + download link):");
    if (!email) return;

    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start checkout");

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "MentorsPath",
        description: data.productTitle,
        order_id: data.razorpayOrderId,
        handler: async function (response) {
          try {
            const verifyRes = await fetch("/api/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.ok) {
              window.location.href = `/checkout/success?order=${verifyData.orderId}&token=${verifyData.token}`;
            } else {
              showToast("Payment verification failed. Contact support.", "error");
            }
          } catch {
            showToast("Something went wrong verifying payment.", "error");
          }
        },
        prefill: { email },
        theme: { color: "#C23B32" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => showToast("Payment failed. Please try again.", "error"));
      rzp.open();
    } catch (err) {
      showToast(err.message || "Could not start checkout.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <button className="btn btn-primary btn-sm buy-btn" onClick={handleBuy} disabled={loading}>
        {loading ? <span className="spinner" /> : label}
      </button>
      {toast && <div className={`toast show ${toast.type === "error" ? "error" : ""}`}>{toast.text}</div>}
    </>
  );
}

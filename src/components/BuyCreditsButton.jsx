"use client";

import { useState } from "react";
import Script from "next/script";

export default function BuyCreditsButton({ packageCode, label = "Buy" }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function verify(response) {
    try {
      const res = await fetch("/api/credits/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      window.location.reload();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
      setBusy(false);
    }
  }

  async function buy() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/credits/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start payment");
      if (!window.Razorpay) throw new Error("Payment window is still loading. Please try again in a moment.");

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "MentorsPath",
        description: data.description,
        order_id: data.razorpayOrderId,
        handler: verify,
        modal: { ondismiss: () => setBusy(false) },
        theme: { color: "#C23B32" },
      });
      rzp.on("payment.failed", () => {
        setMsg({ ok: false, text: "Payment failed. No credits were added. Please try again." });
        setBusy(false);
      });
      rzp.open();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
      setBusy(false);
    }
  }

  return (
    <div>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <button className="btn btn-primary btn-sm" disabled={busy} onClick={buy}>
        {busy ? "Please wait..." : label}
      </button>
      {msg && <div className={`form-msg ${msg.ok ? "ok" : "err"}`} style={{ marginTop: 8 }}>{msg.text}</div>}
    </div>
  );
}
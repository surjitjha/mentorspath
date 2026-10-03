"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Are the solved assignments IGNOU-format compliant?",
    a: "Yes — every assignment follows the current TEE guidelines and question pattern for the term, ready to copy or use as a study reference.",
  },
  {
    q: "How fast is the download after payment?",
    a: "Instantly. Once your Razorpay payment is confirmed, the PDF unlocks on the same page and a download link is shown right away.",
  },
  {
    q: "Can I book a trial before the Maths course?",
    a: "Yes, every student gets one free demo class to check teaching style and fit before enrolling.",
  },
  {
    q: "Do you offer refunds?",
    a: "Digital files are non-refundable once downloaded. For tuition, a full refund applies if cancelled before the first paid class.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <div className="faq-list reveal">
      {FAQS.map((item, i) => (
        <div key={i} className={`faq-item ${open === i ? "open" : ""}`}>
          <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
            {item.q} <span className="plus">+</span>
          </button>
          <div className="faq-a">
            <p>{item.a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

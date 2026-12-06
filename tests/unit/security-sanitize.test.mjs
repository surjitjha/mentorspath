import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeHtml } from "../../src/lib/sanitize.js";
import { hasContactInfo } from "../../src/lib/contact-filter.js";
import { verifyCheckoutSignature } from "../../src/lib/razorpay-sig.js";
import crypto from "node:crypto";

test("sanitizeHtml strips script tags, inline event handlers, and javascript: links", () => {
  const dirty = `<h2 id="intro" onclick="alert(1)">Hello</h2><script>alert(1)</script><p><a href="javascript:alert(2)">Bad</a> <a href="https://mentorspath.studymats.com">Good</a></p>`;
  const clean = sanitizeHtml(dirty);
  assert.equal(clean.includes("<script"), false);
  assert.equal(clean.includes("onclick"), false);
  assert.equal(clean.includes("javascript:"), false);
  assert.equal(clean.includes('<h2 id="intro">Hello</h2>'), true);
  assert.equal(clean.includes('rel="noopener noreferrer"'), true);
});

test("hasContactInfo detects Indian mobile numbers, emails, and URLs", () => {
  assert.equal(hasContactInfo("Call me at 9876543210"), true);
  assert.equal(hasContactInfo("Mail test.tutor@example.com"), true);
  assert.equal(hasContactInfo("Visit https://wa.me/919876543210"), true);
  assert.equal(hasContactInfo("Experienced CBSE Maths tutor in Rohini Sector 15"), false);
});

test("verifyCheckoutSignature validates authentic HMAC-SHA256 signature", () => {
  const secret = "test_secret_123";
  const sig = crypto.createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
  assert.equal(verifyCheckoutSignature("order_1", "pay_1", sig, secret), true);
  assert.equal(verifyCheckoutSignature("order_1", "pay_1", "bad_sig", secret), false);
});

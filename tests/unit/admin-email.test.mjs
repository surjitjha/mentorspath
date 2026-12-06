import test from "node:test";
import assert from "node:assert/strict";
import { buildAdminEmailPayload, escapeHtml, parseRecipients, sendAdminEmail } from "../../src/lib/admin-email.js";

test("escapeHtml neutralizes script and attribute injection", () => {
  const out = escapeHtml(`<script>"alert('xss')" &</script>`);
  assert.equal(out.includes("<script>"), false);
  assert.equal(out, "&lt;script&gt;&quot;alert(&#39;xss&#39;)&quot; &amp;&lt;/script&gt;");
});

test("parseRecipients extracts trimmed email addresses", () => {
  assert.deepEqual(parseRecipients("admin@example.com, team@example.com ; invalid"), [
    "admin@example.com",
    "team@example.com",
  ]);
  assert.deepEqual(parseRecipients(""), []);
});

test("buildAdminEmailPayload escapes fields and links to admin panel", () => {
  const payload = buildAdminEmailPayload({
    subject: "New Lead MP-1",
    badge: "New Lead",
    heading: "Lead <Test>",
    summary: "Summary & info",
    details: [
      { label: "Parent", value: `<img src=x onerror=alert(1)>` },
      { label: "Empty", value: "" },
    ],
    ctaPath: "/admin/dashboard",
    ctaLabel: "Login & Review",
    siteUrl: "https://mentorspath.studymats.com/",
  });

  assert.equal(payload.html.includes("<img"), false);
  assert.equal(payload.html.includes("&lt;img src=x onerror=alert(1)&gt;"), true);
  assert.equal(payload.html.includes("https://mentorspath.studymats.com/admin/dashboard"), true);
  assert.equal(payload.html.includes("https://mentorspath.studymats.com/admin"), true);
  assert.equal(payload.text.includes("Parent: <img src=x onerror=alert(1)>"), true);
  assert.equal(payload.text.includes("Empty:"), false);
});

test("buildAdminEmailPayload rejects protocol-relative ctaPath", () => {
  const payload = buildAdminEmailPayload({
    subject: "Alert",
    heading: "Alert",
    ctaPath: "//evil.com",
    siteUrl: "https://mentorspath.studymats.com",
  });
  assert.equal(payload.html.includes("https://mentorspath.studymats.com/admin/dashboard"), true);
  assert.equal(payload.html.includes("evil.com"), false);
});

test("sendAdminEmail skips gracefully when env vars are missing and sends via Resend when set", async () => {
  const prevKey = process.env.RESEND_API_KEY;
  const prevEmail = process.env.ADMIN_NOTIFY_EMAIL;

  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.ADMIN_NOTIFY_EMAIL;
    const skipped = await sendAdminEmail({ subject: "Test", heading: "Test" });
    assert.equal(skipped.skipped, true);

    process.env.RESEND_API_KEY = "re_test_123";
    process.env.ADMIN_NOTIFY_EMAIL = "owner@example.com";
    let called = null;
    const mockFetch = async (url, init) => {
      called = { url, init };
      return { ok: true, json: async () => ({ id: "email_123" }) };
    };

    const sent = await sendAdminEmail(
      { subject: "Lead Alert", heading: "New Lead", details: [{ label: "Area", value: "Sector 15" }] },
      { fetchImpl: mockFetch }
    );
    assert.equal(sent.ok, true);
    assert.equal(sent.id, "email_123");
    assert.equal(called.url, "https://api.resend.com/emails");
    assert.equal(called.init.headers.Authorization, "Bearer re_test_123");
    const parsedBody = JSON.parse(called.init.body);
    assert.deepEqual(parsedBody.to, ["owner@example.com"]);
    assert.equal(parsedBody.subject, "Lead Alert");
  } finally {
    if (prevKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevKey;
    if (prevEmail === undefined) delete process.env.ADMIN_NOTIFY_EMAIL;
    else process.env.ADMIN_NOTIFY_EMAIL = prevEmail;
  }
});

const DEFAULT_SITE_URL = "https://mentorspath.studymats.com";
const DEFAULT_FROM = "MentorsPath Alerts <onboarding@resend.dev>";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getSiteUrl(raw = process.env.NEXT_PUBLIC_SITE_URL) {
  return String(raw || DEFAULT_SITE_URL).trim().replace(/\/+$/, "") || DEFAULT_SITE_URL;
}

export function parseRecipients(raw = process.env.ADMIN_NOTIFY_EMAIL) {
  return String(raw || "")
    .split(/[,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.includes("@"));
}

function safeCtaPath(ctaPath) {
  const path = String(ctaPath || "/admin/dashboard").trim();
  if (path.startsWith("/") && !path.startsWith("//")) return path;
  return "/admin/dashboard";
}

/**
 * Builds the Resend email payload (subject, HTML, and plain-text fallback)
 * for admin notifications, escaping all dynamic fields.
 */
export function buildAdminEmailPayload({
  subject,
  badge = "Admin Alert",
  heading,
  summary = "",
  details = [],
  ctaPath = "/admin/dashboard",
  ctaLabel = "Open Admin Panel",
  siteUrl = getSiteUrl(),
}) {
  const normalizedSiteUrl = getSiteUrl(siteUrl);
  const actionUrl = `${normalizedSiteUrl}${safeCtaPath(ctaPath)}`;
  const loginUrl = `${normalizedSiteUrl}/admin`;
  const cleanDetails = details
    .filter((d) => d && d.label && d.value !== undefined && d.value !== null && String(d.value).trim() !== "")
    .map((d) => ({ label: String(d.label).trim(), value: String(d.value).trim() }));

  const rowsHtml = cleanDetails
    .map(
      (d) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #E6EDF4;color:#5B6982;font-size:13px;width:150px;vertical-align:top;"><strong>${escapeHtml(d.label)}</strong></td><td style="padding:8px 12px;border-bottom:1px solid #E6EDF4;color:#1D2B45;font-size:14px;vertical-align:top;">${escapeHtml(d.value)}</td></tr>`
    )
    .join("");

  const html = `
<div style="font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#F4F7FA;padding:24px;color:#1D2B45;">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #C7D5E2;border-radius:14px;overflow:hidden;">
    <div style="background:#1D2B45;color:#FFFFFF;padding:16px 22px;">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#E3A63D;font-weight:700;">${escapeHtml(badge)}</div>
      <h2 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#FFFFFF;">${escapeHtml(heading || subject)}</h2>
    </div>
    <div style="padding:20px 22px;">
      ${summary ? `<p style="margin:0 0 16px;font-size:14.5px;line-height:1.6;color:#43506A;">${escapeHtml(summary)}</p>` : ""}
      ${rowsHtml ? `<table style="width:100%;border-collapse:collapse;border:1px solid #E6EDF4;border-radius:8px;margin-bottom:18px;">${rowsHtml}</table>` : ""}
      <div style="margin-top:18px;">
        <a href="${escapeHtml(actionUrl)}" style="display:inline-block;background:#B83229;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:999px;">${escapeHtml(ctaLabel)}</a>
      </div>
      <p style="margin:14px 0 0;font-size:12px;color:#5B6982;">
        Admin Login URL: <a href="${escapeHtml(loginUrl)}" style="color:#B83229;">${escapeHtml(loginUrl)}</a>
      </p>
    </div>
  </div>
</div>`.trim();

  const textLines = [
    `[${badge}] ${heading || subject}`,
    summary ? `\n${summary}` : "",
    cleanDetails.length ? `\n${cleanDetails.map((d) => `- ${d.label}: ${d.value}`).join("\n")}` : "",
    `\n${ctaLabel}: ${actionUrl}`,
    `Admin Login: ${loginUrl}`,
  ].filter(Boolean);

  return {
    subject: String(subject || heading || "MentorsPath Admin Notification").slice(0, 180),
    html,
    text: textLines.join("\n"),
  };
}

/**
 * Sends an email alert to the configured admin email(s) via Resend.
 * Never throws so primary user requests are never blocked by email failures.
 */
export async function sendAdminEmail(options, { fetchImpl = globalThis.fetch } = {}) {
  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  const to = parseRecipients(process.env.ADMIN_NOTIFY_EMAIL);
  if (!apiKey || to.length === 0 || typeof fetchImpl !== "function") {
    return { skipped: true, reason: "missing_config" };
  }

  const from = String(process.env.RESEND_FROM_EMAIL || DEFAULT_FROM).trim() || DEFAULT_FROM;
  const payload = buildAdminEmailPayload(options);

  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
      signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(5000) : undefined,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Admin email send failed:", res.status, errText.slice(0, 300));
      return { ok: false, status: res.status };
    }

    const data = await res.json().catch(() => ({}));
    return { ok: true, id: data?.id || null };
  } catch (err) {
    console.error("Admin email error:", err?.message || err);
    return { ok: false, error: "network_error" };
  }
}

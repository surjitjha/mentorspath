"use client";

import { useEffect, useRef } from "react";

// Usage: <AdUnit slot="1234567890" label={true} />
// label=true shows a small "Advertisement" tag above the ad — required by
// ad policy for native/in-feed placements so users can tell it's an ad.
export default function AdUnit({ slot, format = "auto", label = false }) {
  const insRef = useRef(null);
  const pushed = useRef(false);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch (err) {
      console.error("AdSense push failed:", err);
    }
  }, [clientId]);

  if (!clientId) return null;

  return (
    <div style={{ margin: "24px 0" }}>
      {label && (
        <div style={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6, textAlign: "center" }}>
          Advertisement
        </div>
      )}
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
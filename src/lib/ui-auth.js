const UI_ROLE_COOKIE = "mp_ui_role";
const VALID_ROLES = new Set(["admin", "teacher", "student"]);

/**
 * Sets a lightweight client-readable role hint cookie used strictly for
 * zero-flash header rendering (authorization is always enforced server-side).
 */
export function setUiAuthCookie(res, role) {
  if (!res?.cookies || !VALID_ROLES.has(role)) return;
  res.cookies.set(UI_ROLE_COOKIE, role, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export function clearUiAuthCookie(res) {
  if (!res?.cookies) return;
  res.cookies.set(UI_ROLE_COOKIE, "", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export function signAdminSession() {
  return jwt.sign({ role: "admin" }, SECRET, { expiresIn: "12h" });
}

export function verifyAdminSession(token) {
  try {
    const decoded = jwt.verify(token, SECRET);
    return decoded.role === "admin";
  } catch {
    return false;
  }
}

// Download tokens are tied to a specific paid order and expire quickly,
// so a link can't be shared/reused indefinitely.
export function signDownloadToken(orderId) {
  return jwt.sign({ orderId }, SECRET, { expiresIn: "30m" });
}

export function verifyDownloadToken(token) {
  try {
    const decoded = jwt.verify(token, SECRET);
    return decoded.orderId;
  } catch {
    return null;
  }
}

import jwt from "jsonwebtoken";

// Fail-closed: weak ya missing secret par app kaam nahi karega
function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32 || s === "change-this-to-a-long-random-string") {
    throw new Error("JWT_SECRET missing or too weak (min 32 chars)");
  }
  return s;
}

export function signAdminSession() {
  return jwt.sign({ role: "admin" }, getSecret(), {
    algorithm: "HS256",
    expiresIn: "12h",
  });
}

export function verifyAdminSession(token) {
  const secret = getSecret();
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    return decoded.role === "admin";
  } catch {
    return false;
  }
}

export function signDownloadToken(orderId) {
  return jwt.sign({ orderId }, getSecret(), {
    algorithm: "HS256",
    expiresIn: "30m",
  });
}

export function verifyDownloadToken(token) {
  const secret = getSecret();
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    return decoded.orderId || null;
  } catch {
    return null;
  }
}